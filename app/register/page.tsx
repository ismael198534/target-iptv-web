import type { Metadata } from "next";
import AuthForm from "@/app/account/auth-form";

export const metadata: Metadata = {
  title: "إنشاء حساب | Target IPTV",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
