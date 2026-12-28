import "server-only";

import { createPrivateKey, sign, type KeyObject } from "node:crypto";

import { licensePlanName, type ActivationPlan } from "./catalog";

export const onlineSigningKeyId = "web-2026-02";

let cachedPrivateKey: KeyObject | null = null;

function privateKey(): KeyObject {
  if (cachedPrivateKey) {
    return cachedPrivateKey;
  }

  const encoded = process.env.TARGET_ONLINE_LICENSE_PRIVATE_KEY_BASE64?.trim();
  if (!encoded) {
    throw new Error("Online activation signing is not configured.");
  }

  const key = createPrivateKey({
    key: Buffer.from(encoded, "base64"),
    format: "der",
    type: "pkcs8",
  });
  if (key.asymmetricKeyType !== "ed25519") {
    throw new Error("Online activation signing key must be Ed25519.");
  }

  cachedPrivateKey = key;
  return key;
}

export function signingConfigurationReady(): boolean {
  try {
    privateKey();
    return true;
  } catch {
    return false;
  }
}

function base64Url(value: Buffer): string {
  return value
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

export function issueOnlineLicense(input: {
  deviceKey: string;
  plan: ActivationPlan;
  activatedAt: Date;
  expiresAt: Date;
  licenseId: string;
}): string {
  const payload = {
    v: 2,
    kid: onlineSigningKeyId,
    source: "web",
    device: input.deviceKey,
    plan: licensePlanName(input.plan),
    issuedAt: Math.floor(input.activatedAt.getTime() / 1000),
    expiresAt: Math.floor(input.expiresAt.getTime() / 1000),
    id: input.licenseId,
  };
  const payloadBytes = Buffer.from(JSON.stringify(payload), "utf8");
  const signature = sign(null, payloadBytes, privateKey());
  return `TGT2.${base64Url(payloadBytes)}.${base64Url(signature)}`;
}
