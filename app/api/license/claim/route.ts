import { NextResponse } from "next/server";

import {
  isValidClaimToken,
  isValidDeviceKey,
  normalizeClaimToken,
  normalizeDeviceKey,
} from "@/lib/licensing/catalog";
import { signingConfigurationReady } from "@/lib/licensing/signing";
import { claimOnlineLicense } from "@/lib/licensing/stripe-license";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const responseHeaders = {
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store, max-age=0",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: responseHeaders });
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 2048) {
    return NextResponse.json(
      { error: "Activation request is too large." },
      { status: 413, headers: responseHeaders },
    );
  }

  let body: Record<string, unknown>;
  try {
    const rawBody = await request.text();
    if (rawBody.length > 2048) {
      return NextResponse.json(
        { error: "Activation request is too large." },
        { status: 413, headers: responseHeaders },
      );
    }
    const value: unknown = JSON.parse(rawBody);
    if (!value || typeof value !== "object") {
      throw new Error("Invalid body");
    }
    body = value as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid activation request." },
      { status: 400, headers: responseHeaders },
    );
  }

  const deviceKey = normalizeDeviceKey(body.deviceKey);
  const claimToken = normalizeClaimToken(body.claimToken);
  if (!isValidDeviceKey(deviceKey) || !isValidClaimToken(claimToken)) {
    return NextResponse.json(
      { error: "Invalid activation request." },
      { status: 400, headers: responseHeaders },
    );
  }
  if (!signingConfigurationReady()) {
    return NextResponse.json(
      { error: "Automatic activation is not configured yet." },
      { status: 503, headers: responseHeaders },
    );
  }

  try {
    const result = await claimOnlineLicense({ deviceKey, claimToken });
    return NextResponse.json(result, { headers: responseHeaders });
  } catch (error) {
    console.error(
      "Automatic license claim failed",
      error instanceof Error ? error.message : "Unknown activation error",
    );
    return NextResponse.json(
      { error: "Activation verification is temporarily unavailable." },
      { status: 503, headers: responseHeaders },
    );
  }
}
