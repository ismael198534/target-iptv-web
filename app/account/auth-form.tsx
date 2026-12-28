"use client";
import "./account.css";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type Mode = "login" | "register";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const registering = mode === "register";
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(registering ? "/api/account/register" : "/api/account/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          ...(registering ? { displayName, termsAccepted } : {}),
          email,
          password,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذّر إكمال الطلب.");
      router.replace("/account");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "تعذّر إكمال الطلب.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="account-auth-shell">
      <div className="account-auth-backdrop" aria-hidden="true" />
      <Link href="/" className="account-auth-brand">
        <span className="account-brand-mark">T</span>
        <span><strong>TARGET IPTV</strong><small>PLAYER ACCOUNT</small></span>
      </Link>

      <section className="account-auth-card">
        <div className="account-auth-kicker"><span /> حساب المستخدم</div>
        <h1>{registering ? "أنشئ حسابك" : "مرحباً بعودتك"}</h1>
        <p className="account-auth-intro">
          {registering
            ? "أنشئ حساباً لإدارة أجهزتك وسيرفرات IPTV وقوائم التشغيل في مكان واحد."
            : "سجّل الدخول للوصول إلى أجهزتك وسيرفراتك وقوائم التشغيل المحفوظة."}
        </p>

        <form className="account-form" onSubmit={submit}>
          {registering && (
            <label>
              <span>الاسم المعروض</span>
              <input
                autoComplete="name"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="اسمك"
                minLength={2}
                maxLength={80}
                required
              />
            </label>
          )}
          <label>
            <span>البريد الإلكتروني</span>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              dir="ltr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              maxLength={254}
              required
            />
          </label>
          <label>
            <span>كلمة المرور</span>
            <input
              type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={registering ? "12 حرفاً على الأقل" : "كلمة المرور"}
              minLength={registering ? 12 : 1}
              maxLength={128}
              required
            />
            {registering && <small className="account-field-hint">استخدم 12 حرفاً على الأقل. لا تستخدم كلمة مرور حساب آخر.</small>}
          </label>

          {registering && (
            <label className="account-checkbox">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(event) => setTermsAccepted(event.target.checked)}
                required
              />
              <span>أوافق على <Link href="/terms">شروط الاستخدام</Link> و<Link href="/privacy-policy">سياسة الخصوصية</Link>.</span>
            </label>
          )}

          {error && <div className="account-alert account-alert--error" role="alert">{error}</div>}
          <button className="account-primary-button" type="submit" disabled={busy || (registering && !termsAccepted)}>
            {busy ? "جارٍ المعالجة…" : registering ? "إنشاء الحساب" : "تسجيل الدخول"}
          </button>
        </form>

        <div className="account-auth-switch">
          {registering ? (
            <>لديك حساب بالفعل؟ <Link href="/login">تسجيل الدخول</Link></>
          ) : (
            <>ليس لديك حساب؟ <Link href="/register">إنشاء حساب جديد</Link></>
          )}
        </div>
      </section>

      <p className="account-auth-footnote">Target IPTV Player · حساب إدارة الأجهزة وقوائم التشغيل فقط</p>
    </main>
  );
}
