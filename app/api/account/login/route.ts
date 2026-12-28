import { NextResponse } from "next/server";
import {
  createSessionCookie,
  findAccountByEmail,
  normalizeEmail,
  publicAccount,
  requestIsSameOrigin,
  validEmail,
  verifyPassword,
} from "@/lib/accounts/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const recentFailures = new Map<string, { count: number; resetAt: number }>();

function tooManyAttempts(key: string): boolean {
  const now = Date.now();
  const entry = recentFailures.get(key);
  if (!entry || entry.resetAt <= now) {
    recentFailures.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

export async function POST(request: Request) {
  if (!requestIsSameOrigin(request)) {
    return NextResponse.json({ error: "Request origin rejected." }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 4096) throw new Error("Too large");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") throw new Error("Invalid body");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "بيانات تسجيل الدخول غير صالحة." }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (!validEmail(email) || password.length === 0 || password.length > 128) {
    return NextResponse.json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." }, { status: 400 });
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = `${email}:${forwarded}`;
  if (tooManyAttempts(key)) {
    return NextResponse.json(
      { error: "محاولات كثيرة. حاول مرة أخرى بعد 15 دقيقة." },
      { status: 429, headers: { "Retry-After": "900" } },
    );
  }

  try {
    const found = await findAccountByEmail(email);
    const dummySalt = Buffer.alloc(16, 0x5a).toString("base64url");
    const dummyHash = Buffer.alloc(64).toString("base64url");
    const valid = await verifyPassword(
      password,
      found?.value.passwordSalt ?? dummySalt,
      found?.value.passwordHash ?? dummyHash,
    );

    if (!found || !valid) {
      return NextResponse.json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." }, { status: 401 });
    }

    recentFailures.delete(key);
    const response = NextResponse.json({ ok: true, account: publicAccount(found.value) });
    response.headers.set("Set-Cookie", createSessionCookie(found.value));
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    console.error("User login failed:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "تعذّر تسجيل الدخول حالياً. حاول مرة أخرى." }, { status: 503 });
  }
}
