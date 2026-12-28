import type { Metadata } from "next";
import Link from "next/link";
import CheckoutForm from "./checkout-form";

export const metadata: Metadata = {
  title: "Secure App Activation",
  description: "Choose a yearly or lifetime Target IPTV Player app activation.",
  robots: { index: false, follow: false },
};

export type ActivationPlan = "yearly" | "lifetime";

const appDownloadUrl = process.env.NEXT_PUBLIC_APP_DOWNLOAD_URL ?? "/contact";

const plans = {
  yearly: {
    label: "Yearly app activation",
    price: 5,
    duration: "365 days",
    description: "Fixed one-year app entitlement with no automatic renewal.",
  },
  lifetime: {
    label: "Lifetime app activation",
    price: 15,
    duration: "Lifetime",
    description: "One-time app entitlement for the registered activation device.",
  },
} satisfies Record<ActivationPlan, { label: string; price: number; duration: string; description: string }>;

function readPlan(value: string | string[] | undefined): ActivationPlan {
  const selected = Array.isArray(value) ? value[0] : value;
  return selected === "yearly" || selected === "annual" ? "yearly" : "lifetime";
}

function readText(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function Brand() {
  return <span className="brand"><span className="brand__mark" aria-hidden="true"><span /></span><span className="brand__copy"><strong>TARGET</strong><small>IPTV PLAYER</small></span></span>;
}

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string | string[]; device?: string | string[]; claim?: string | string[] }> }) {
  const parameters = await searchParams;
  const plan = readPlan(parameters.plan);
  const selected = plans[plan];
  const initialDeviceKey = readText(parameters.device).toUpperCase().replace(/[^A-Z0-9]/g, "");
  const initialClaimToken = readText(parameters.claim);

  return (
    <main className="subpage-shell">
      <div className="subpage-wrap">
        <div className="subpage-topbar"><Link href="/"><Brand /></Link><Link className="back-link" href="/#pricing">← Back to pricing</Link></div>
        <div className="checkout-layout">
          <section className="checkout-card">
            <span className="subpage-card__eyebrow">SECURE APP CHECKOUT</span>
            <h1>Activate your player.</h1>
            <p>Open this checkout from Target IPTV Player. After Stripe confirms payment, the linked app checks and installs its license automatically.</p>
            <CheckoutForm plan={plan} label={selected.label} price={selected.price} initialDeviceKey={initialDeviceKey} initialClaimToken={initialClaimToken} appDownloadUrl={appDownloadUrl} />
          </section>

          <aside className="order-card" aria-label="Order summary">
            <div className="order-plan"><div><small>SELECTED PLAN</small><h2>{selected.label}</h2></div><div className="order-price"><span>€</span>{selected.price}</div></div>
            <ul className="order-list">
              <li><span aria-hidden="true">✓</span><span>{selected.duration} of Target IPTV Player access</span></li>
              <li><span aria-hidden="true">✓</span><span>{selected.description}</span></li>
              <li><span aria-hidden="true">✓</span><span>Payment is processed securely by Stripe</span></li>
              <li><span aria-hidden="true">✓</span><span>Your playlists, servers and media remain separate</span></li>
            </ul>
            <div className="notice-box"><span aria-hidden="true">!</span><p><strong>App license only</strong>No IPTV subscription, playlist, channels, movies or series are included in this purchase.</p></div>
            <div className="secure-note"><span aria-hidden="true">◇</span><span>Activation is bound to the Device Key entered at checkout. Check it carefully before paying.</span></div>
          </aside>
        </div>
      </div>
    </main>
  );
}
