import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  randomBytes,
  randomUUID,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { del, get, put } from "@vercel/blob";

const SESSION_COOKIE = "target_user_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 14;
const MAX_DEVICES = 20;
const MAX_SERVERS = 20;

export type AccountDevice = {
  id: string;
  deviceKey: string;
  name: string;
  platform: "google-tv" | "android-tv" | "android" | "webos" | "other";
  model: string;
  macAddress: string;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type StoredServer = {
  id: string;
  name: string;
  type: "xtream" | "m3u";
  serverUrlEncrypted: string;
  playlistUrlEncrypted: string;
  epgUrlEncrypted: string;
  usernameEncrypted: string;
  passwordEncrypted: string;
  createdAt: string;
  updatedAt: string;
};

export type UserAccount = {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  passwordSalt: string;
  sessionVersion: number;
  devices: AccountDevice[];
  servers: StoredServer[];
  createdAt: string;
  updatedAt: string;
};

export type PublicAccount = Pick<
  UserAccount,
  "id" | "email" | "displayName" | "devices" | "createdAt" | "updatedAt"
>;

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function validEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function validDisplayName(value: string): boolean {
  return value.trim().length >= 2 && value.trim().length <= 80;
}

function accountPath(userId: string): string {
  return `accounts/users/${userId}.json`;
}

function emailIndexPath(email: string): string {
  const digest = createHash("sha256").update(email, "utf8").digest("hex");
  return `accounts/email-index/${digest}.json`;
}

function requireSecret(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not configured.`);
  }
  return value;
}

function encryptionKey(): Buffer {
  const key = Buffer.from(
    requireSecret("TARGET_USER_DATA_ENCRYPTION_KEY_BASE64"),
    "base64",
  );
  if (key.length !== 32) {
    throw new Error("User data encryption key must be 32 bytes.");
  }
  return key;
}

function sessionSecret(): Buffer {
  const value = Buffer.from(requireSecret("TARGET_USER_SESSION_SECRET"), "base64url");
  if (value.length < 32) {
    throw new Error("User session signing key is too short.");
  }
  return value;
}

async function derivePasswordHash(
  password: string,
  salt: Buffer,
): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, {
      N: 1 << 15,
      r: 8,
      p: 1,
      maxmem: 128 * 1024 * 1024,
    }, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey as Buffer);
    });
  });
}

export async function makePasswordHash(password: string): Promise<{
  hash: string;
  salt: string;
}> {
  const salt = randomBytes(16);
  const hash = await derivePasswordHash(password, salt);
  return {
    hash: hash.toString("base64url"),
    salt: salt.toString("base64url"),
  };
}

export async function verifyPassword(
  password: string,
  saltValue: string,
  hashValue: string,
): Promise<boolean> {
  try {
    const expected = Buffer.from(hashValue, "base64url");
    const actual = await derivePasswordHash(
      password,
      Buffer.from(saltValue, "base64url"),
    );
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

export function encryptSecret(value: string): string {
  if (!value) return "";
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return [
    iv.toString("base64url"),
    tag.toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
}

export function decryptSecret(value: string): string {
  if (!value) return "";
  const [ivValue, tagValue, ciphertextValue] = value.split(".");
  if (!ivValue || !tagValue || ciphertextValue === undefined) {
    throw new Error("Stored server credential is malformed.");
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(ivValue, "base64url"),
  );
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(ciphertextValue, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

async function readJson<T>(
  pathname: string,
): Promise<{ value: T; etag: string } | null> {
  const blob = await get(pathname, { access: "private", useCache: false });
  if (!blob || blob.statusCode !== 200 || !blob.stream) return null;
  const raw = await new Response(blob.stream).text();
  return { value: JSON.parse(raw) as T, etag: blob.blob.etag };
}

async function writeJson(
  pathname: string,
  value: unknown,
  options: { allowOverwrite: boolean; ifMatch?: string },
): Promise<void> {
  await put(pathname, JSON.stringify(value), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: options.allowOverwrite,
    ...(options.ifMatch ? { ifMatch: options.ifMatch } : {}),
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function readAccount(userId: string) {
  return readJson<UserAccount>(accountPath(userId));
}

export async function findAccountByEmail(email: string) {
  const index = await readJson<{ userId: string; email: string }>(
    emailIndexPath(email),
  );
  if (!index || index.value.email !== email) return null;
  const account = await readAccount(index.value.userId);
  return account;
}

export async function createAccount(input: {
  email: string;
  displayName: string;
  password: string;
}): Promise<UserAccount> {
  const email = normalizeEmail(input.email);
  const userId = randomUUID();
  const now = new Date().toISOString();
  const password = await makePasswordHash(input.password);

  const account: UserAccount = {
    id: userId,
    email,
    displayName: input.displayName.trim(),
    passwordHash: password.hash,
    passwordSalt: password.salt,
    sessionVersion: 1,
    devices: [],
    servers: [],
    createdAt: now,
    updatedAt: now,
  };

  const indexPath = emailIndexPath(email);
  await writeJson(indexPath, { userId, email }, { allowOverwrite: false });
  try {
    await writeJson(accountPath(userId), account, { allowOverwrite: false });
  } catch (error) {
    await del(indexPath).catch(() => undefined);
    throw error;
  }
  return account;
}

export async function updateAccount(
  userId: string,
  mutate: (account: UserAccount) => UserAccount,
): Promise<UserAccount> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const current = await readAccount(userId);
    if (!current) throw new Error("ACCOUNT_NOT_FOUND");
    const next = mutate(current.value);
    next.updatedAt = new Date().toISOString();
    try {
      await writeJson(accountPath(userId), next, {
        allowOverwrite: true,
        ifMatch: current.etag.replace(/^W\//, ""),
      });
      return next;
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (!/precondition|etag mismatch/i.test(message) || attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, 40 * (attempt + 1)));
    }
  }
  throw new Error("ACCOUNT_UPDATE_CONFLICT");
}

export function publicAccount(account: UserAccount): PublicAccount {
  return {
    id: account.id,
    email: account.email,
    displayName: account.displayName,
    devices: account.devices,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}

function signature(payload: string): string {
  return createHmac("sha256", sessionSecret())
    .update(payload, "utf8")
    .digest("base64url");
}

export function createSessionCookie(account: UserAccount): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: account.id,
      version: account.sessionVersion,
      exp: Math.floor(Date.now() / 1000) + SESSION_DURATION_SECONDS,
    }),
  ).toString("base64url");
  const token = `${payload}.${signature(payload)}`;
  return [
    `${SESSION_COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    `Max-Age=${SESSION_DURATION_SECONDS}`,
  ].join("; ");
}

export function clearSessionCookie(): string {
  return [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    ...(process.env.NODE_ENV === "production" ? ["Secure"] : []),
    "SameSite=Lax",
    "Max-Age=0",
  ].join("; ");
}

function readCookie(request: Request, name: string): string {
  const header = request.headers.get("cookie") ?? "";
  const prefix = `${name}=`;
  const part = header.split(";").map((value) => value.trim()).find((value) => value.startsWith(prefix));
  return part ? decodeURIComponent(part.slice(prefix.length)) : "";
}

export async function authenticatedAccount(
  request: Request,
): Promise<UserAccount | null> {
  const token = readCookie(request, SESSION_COOKIE);
  const [payload, suppliedSignature] = token.split(".");
  if (!payload || !suppliedSignature) return null;

  try {
    const expected = Buffer.from(signature(payload), "base64url");
    const supplied = Buffer.from(suppliedSignature, "base64url");
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
      return null;
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { sub?: string; version?: number; exp?: number };

    if (
      typeof data.sub !== "string" ||
      !data.sub ||
      typeof data.version !== "number" ||
      typeof data.exp !== "number" ||
      data.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    const account = await readAccount(data.sub);
    if (!account || account.value.sessionVersion !== data.version) {
      return null;
    }
    return account.value;
  } catch {
    return null;
  }
}

export function requestIsSameOrigin(request: Request): boolean {
  const originValue = request.headers.get("origin");
  if (!originValue) return false;
  try {
    const origin = new URL(originValue);
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
    const host = forwardedHost || request.headers.get("host");
    const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
    const protocol = forwardedProtocol || new URL(request.url).protocol.replace(":", "");
    return Boolean(host) && origin.protocol === `${protocol}:` && origin.host.toLowerCase() === host!.toLowerCase();
  } catch {
    return false;
  }
}

export const accountLimits = {
  devices: MAX_DEVICES,
  servers: MAX_SERVERS,
};
