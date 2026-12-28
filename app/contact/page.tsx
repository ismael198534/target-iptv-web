import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Contact & Support", description: "Contact Target IPTV Player for app, billing or activation support.", alternates: { canonical: "/contact" } };
const supportEmail = "ismael.almohimed@hotmail.com";

function Brand() {
  return <span className="brand"><span className="brand__mark" aria-hidden="true"><span /></span><span className="brand__copy"><strong>TARGET</strong><small>IPTV PLAYER</small></span></span>;
}

export default function ContactPage() {
  return (
    <main className="subpage-shell">
      <div className="subpage-wrap">
        <div className="subpage-topbar"><Link href="/"><Brand /></Link><Link className="back-link" href="/">← Back to home</Link></div>
        <section className="subpage-card">
          <span className="subpage-card__eyebrow">CONTACT & SUPPORT</span>
          <h1>Help with the player, clearly separated.</h1>
          <p className="lead">We can help with Target IPTV Player installation, app activation and billing. Questions about channels or media subscriptions belong to the independent provider you chose.</p>
          <div className="contact-grid">
            <article className="contact-card"><span aria-hidden="true">✉</span><h2>Activation & billing</h2><p>Include your Stripe receipt and Target IPTV Device Key so the correct app activation can be checked.</p><a href={`mailto:${supportEmail}?subject=Target%20IPTV%20Activation%20Support`}>{supportEmail}</a></article>
            <article className="contact-card"><span aria-hidden="true">◇</span><h2>Technical app support</h2><p>Include the app version, operating system, device model and a description of the problem.</p><a href={`mailto:${supportEmail}?subject=Target%20IPTV%20Technical%20Support`}>Open support email</a></article>
          </div>
          <div className="notice-box"><span aria-hidden="true">!</span><p><strong>Protect your provider account</strong>Never email playlist URLs, IPTV usernames, passwords, portal credentials, PINs or private activation-signing keys. Target IPTV Player does not sell provider subscriptions.</p></div>
        </section>
      </div>
    </main>
  );
}
