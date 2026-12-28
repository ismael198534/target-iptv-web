import type { Metadata } from "next";
import AccountClient from "./account-client";

export const metadata: Metadata = {
  title: "حسابي | Target IPTV",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountClient />;
}
