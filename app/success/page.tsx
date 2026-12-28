import type { Metadata } from "next";
import Link from "next/link";

import { fulfillCheckoutSession, type LicenseClaimResult } from "@/lib/licensing/stripe-license";

export const metadata: Metadata = { title: "Payment Received", robots: { index: false, follow: false } };

function Brand() {
  return <span className="brand"><span className="brand__mark" aria-hidden="true"><span /></span><span className="brand__copy"><strong>TARGET</strong><small>IPTV PLAYER</small></span></span>;
}

async function activationResult(sessionId: string): Promise<LicenseClaimResult> {
  if (!sessionId) {
    return { status: "not_found" };
  }
  try {
    return await fulfillCheckoutSession(sessionId);
  } catch (error) {
    console.error(
      "Checkout landing-page fulfilment failed",
      error instanceof Error ? error.message : "Unknown activation error",
    );
    return { status: "pending" };
  }
}

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const value = (await searchParams).session_id;
  const sessionId = (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  const result = await activationResult(sessionId);
  const ready = result.status === "active";
  return (
    <main className="subpage-shell">
      <div className="subpage-wrap">
        <div className="subpage-topbar"><Link href="/"><Brand /></Link><Link className="back-link" href="/">Back to home →</Link></div>
        <section className="subpage-card success-card">
          <div className="success-mark" aria-hidden="true">✓</div>
          <span className="subpage-card__eyebrow">{ready ? "ACTIVATION READY" : "PAYMENT PROCESSING"}</span>
          <h1>{ready ? "Thank you. Return to the app." : "Stripe is confirming your payment."}</h1>
          <p className="lead">{ready ? "Your paid app license is ready. Return to Target IPTV Player; it will verify and install the activation automatically." : "Keep this page open until Stripe completes the payment, then return to Target IPTV Player and choose Check payment activation."}</p>
          <div className="success-steps">
            <div><span>01</span><strong>Payment verified</strong><p>Stripe securely confirms the €5 or €15 app-license payment.</p></div>
            <div><span>02</span><strong>Device matched</strong><p>The payment remains bound to the Device Key and private connection code.</p></div>
            <div><span>03</span><strong>Automatic activation</strong><p>The player securely downloads and verifies its signed license.</p></div>
          </div>
          <div className="notice-box"><span aria-hidden="true">!</span><p><strong>App license only</strong>This payment activates Target IPTV Player. It does not include channels, playlists or an IPTV subscription.</p></div>
          <div className="success-actions"><span className="button button--primary">Return to Target IPTV Player</span><Link className="button button--ghost" href="/contact">Activation help</Link></div>
        </section>
      </div>
    </main>
  );
}
