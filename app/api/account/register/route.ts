import { NextResponse } from "next/server";
import {
  createAccount,
  createSessionCookie,
  normalizeEmail,
  publicAccount,
  requestIsSameOrigin,
  validDisplayName,
  validEmail,
} from "@/lib/accounts/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    return NextResponse.json({ error: "بيانات التسجيل غير صالحة." }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!validEmail(email)) {
    return NextResponse.json({ error: "أدخل بريداً إلكترونياً صالحاً." }, { status: 400 });
  }
  if (!validDisplayName(displayName)) {
    return NextResponse.json({ error: "الاسم يجب أن يتكون من حرفين إلى 80 حرفاً." }, { status: 400 });
  }
  if (password.length < 12 || password.length > 128) {
    return NextResponse.json({ error: "كلمة المرور يجب أن تتكون من 12 إلى 128 حرفاً." }, { status: 400 });
  }
  if (body.termsAccepted !== true) {
    return NextResponse.json({ error: "يجب الموافقة على شروط الموقع وسياسة الخصوصية." }, { status: 400 });
  }

  try {
    const account = await createAccount({ email, displayName, password });
    const response = NextResponse.json({ ok: true, account: publicAccount(account) }, { status: 201 });
    response.headers.set("Set-Cookie", createSessionCookie(account));
    response.headers.set("Cache-Control", "no-store");
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (/already exists|already present|precondition|409/i.test(message)) {
      return NextResponse.json({ error: "يوجد حساب مسجل بهذا البريد الإلكتروني." }, { status: 409 });
    }
    console.error("User registration failed:", message || "unknown");
    return NextResponse.json({ error: "تعذّر إنشاء الحساب حالياً. حاول مرة أخرى." }, { status: 503 });
  }
}
