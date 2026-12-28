import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  accountLimits,
  authenticatedAccount,
  decryptSecret,
  encryptSecret,
  requestIsSameOrigin,
  updateAccount,
  type StoredServer,
} from "@/lib/accounts/store";

export const dynamic = "force-dynamic";

type ServerInput = {
  name: string;
  type: "xtream" | "m3u";
  serverUrl: string;
  playlistUrl: string;
  epgUrl: string;
  username: string;
  password: string;
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function parseUrl(value: string): string | null {
  if (!value || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    if (url.username || url.password || url.hash) return null;
    return url.toString();
  } catch {
    return null;
  }
}

async function parseBody(request: Request): Promise<Record<string, unknown> | null> {
  const raw = await request.text();
  if (raw.length > 8192) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === "object" ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

function readInput(body: Record<string, unknown>): ServerInput | null {
  const name = text(body.name, 60);
  const typeValue = text(body.type, 12);
  if (name.length < 2 || !["xtream", "m3u"].includes(typeValue)) return null;

  const serverUrl = text(body.serverUrl, 2048);
  const playlistUrl = text(body.playlistUrl, 2048);
  const epgUrl = text(body.epgUrl, 2048);
  const username = text(body.username, 160);
  const password = typeof body.password === "string" ? body.password : "";

  if (typeValue === "xtream") {
    if (!parseUrl(serverUrl) || !username || username.length > 160 || password.length > 256) return null;
  } else {
    if (!parseUrl(playlistUrl) || (epgUrl && !parseUrl(epgUrl))) return null;
  }
  if (typeValue === "xtream" && epgUrl && !parseUrl(epgUrl)) return null;

  return {
    name,
    type: typeValue as ServerInput["type"],
    serverUrl: serverUrl ? parseUrl(serverUrl) ?? "" : "",
    playlistUrl: playlistUrl ? parseUrl(playlistUrl) ?? "" : "",
    epgUrl: epgUrl ? parseUrl(epgUrl) ?? "" : "",
    username,
    password,
  };
}

function publicServer(server: StoredServer) {
  return {
    id: server.id,
    name: server.name,
    type: server.type,
    serverUrl: decryptSecret(server.serverUrlEncrypted),
    playlistUrl: decryptSecret(server.playlistUrlEncrypted),
    epgUrl: decryptSecret(server.epgUrlEncrypted),
    username: decryptSecret(server.usernameEncrypted),
    createdAt: server.createdAt,
    updatedAt: server.updatedAt,
  };
}

export async function GET(request: Request) {
  const account = await authenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const servers = account.servers.map(publicServer);
    return NextResponse.json({ servers }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Playlist credential decryption failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "تعذّر قراءة بيانات قوائم التشغيل بأمان." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!requestIsSameOrigin(request)) return NextResponse.json({ error: "Origin rejected." }, { status: 403 });
  const account = await authenticatedAccount(request);
  if (!account) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await parseBody(request);
  if (!body) return NextResponse.json({ error: "بيانات السيرفر غير صالحة." }, { status: 400 });
  const input = readInput(body);
  if (!input) return NextResponse.json({ error: "تحقق من نوع السيرفر والرابط وبيانات الدخول." }, { status: 400 });
  if (input.type === "xtream" && !input.password) {
    return NextResponse.json({ error: "كلمة المرور مطلوبة لسيرفر Xtream." }, { status: 400 });
  }

  const now = new Date().toISOString();
  const server: StoredServer = {
    id: randomUUID(),
    name: input.name,
    type: input.type,
    serverUrlEncrypted: encryptSecret(input.serverUrl),
    playlistUrlEncrypted: encryptSecret(input.playlistUrl),
    epgUrlEncrypted: encryptSecret(input.epgUrl),
    usernameEncrypted: encryptSecret(input.username),
    passwordEncrypted: encryptSecret(input.password),
    createdAt: now,
    updatedAt: now,
  };

  try {
    const updated = await updateAccount(account.id, (current) => {
      if (current.servers.length >= accountLimits.servers) throw new Error("SERVER_LIMIT");
      return { ...current, servers: [...current.servers, server] };
    });
    return NextResponse.json({ ok: true, servers: updated.servers.map(publicServer) }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "SERVER_LIMIT") return NextResponse.json({ error: "الحد الأقصى 20 قائمة تشغيل لكل حساب." }, { status: 409 });
    console.error("Playlist creation failed:", code);
    return NextResponse.json({ error: "تعذّر حفظ السيرفر. حدّث الصفحة وحاول مجدداً." }, { status: 409 });
  }
}
