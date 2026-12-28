import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms of Service", description: "Terms for using and activating Target IPTV Player.", alternates: { canonical: "/terms" } };

function Brand() {
  return <span className="brand"><span className="brand__mark" aria-hidden="true"><span /></span><span className="brand__copy"><strong>TARGET</strong><small>IPTV PLAYER</small></span></span>;
}

export default function TermsPage() {
  return (
    <main className="subpage-shell">
      <div className="subpage-wrap">
        <div className="subpage-topbar"><Link href="/"><Brand /></Link><Link className="back-link" href="/">← Back to home</Link></div>
        <article className="subpage-card">
          <span className="subpage-card__eyebrow">LEGAL</span><h1>Terms of Service</h1><p className="lead">These terms govern the Target IPTV Player application, trial and app activations. They do not create or include any IPTV content subscription.</p><p className="legal-date">Last updated: December 28, 2026</p>
          <div className="notice-box"><span aria-hidden="true">!</span><p><strong>Player license only</strong>Target IPTV Player does not provide, host, sell, recommend or bundle channels, playlists, provider accounts, movies, series or live streams.</p></div>
          <div className="legal-content">
            <section><h2>1. Eligibility and acceptance</h2><p>By installing, purchasing or using Target IPTV Player, you accept these terms and confirm that you may lawfully use the sources you add. If you do not accept them, do not use the application or checkout.</p></section>
            <section><h2>2. Lawful user-provided content</h2><p>You are solely responsible for playlists, portals, server credentials and media sources entered into the player. You must have authorization to access the content and comply with copyright, contract and telecommunications rules in your country.</p></section>
            <section><h2>3. Website accounts, devices and playlists</h2><p>You may create a website account to save device details and manage multiple playlist sources. The portal currently allows up to 20 device records and 20 server or playlist records per account. You are responsible for the accuracy of the Device Keys, MAC addresses, server URLs, usernames, passwords and playlist URLs you enter. Keep your account password private and use a strong password that you do not reuse elsewhere.</p><p>The website stores connection details to help you manage your own sources. Adding or editing a source on the website does not create an IPTV subscription, change your provider contract or guarantee that the source will play. You must have permission to use every server, playlist and item of content you add. A website device record is a management entry; entering a Device Key alone does not prove that you own or control that device.</p><p>Playlist and server records are currently managed in the website account portal. They are not automatically synchronized into the installed TV application in this release unless a separately documented app sync feature is provided.</p></section>
            <section><h2>4. Seven-day trial</h2><p>The app offers a full seven-day trial beginning on first eligible launch. It does not require payment details, does not charge automatically and is intended once per device. Attempts to reset or manipulate the trial may be rejected.</p></section>
            <section><h2>5. App activation plans</h2><ul><li><strong>Yearly:</strong> a fixed 365-day app entitlement priced at €5 on this direct channel, without automatic renewal.</li><li><strong>Lifetime:</strong> a one-time app entitlement priced at €15 on this direct channel for the registered activation device.</li><li>Store prices and terms may differ because Apple or Google controls displayed pricing, taxes and restoration.</li></ul></section>
            <section><h2>6. Device binding and activation</h2><p>Direct checkout opened from the app is linked to its Device Key and a private installation claim token. After verified payment, the player retrieves and verifies a cryptographically signed device-bound license automatically. You are responsible for checking the Device Key before paying. The application owner may also issue a manual annual or lifetime activation for a friend or relative using a separate private administration tool; this does not transfer ownership of that tool or its signing key.</p></section>
            <section><h2>7. Expiration and stored data</h2><p>When a trial or time-limited app activation expires, playback features may lock until a valid entitlement is applied. Locally saved servers, favorites and settings are not intentionally deleted merely because the app license expired.</p></section>
            <section><h2>8. Compatibility and third-party services</h2><p>Supported source types do not guarantee compatibility with every provider, codec, portal or network. Third-party services may change, limit connections, block clients or stop operating. Browser builds are additionally subject to CORS and codec restrictions outside our control.</p></section>
            <section><h2>9. Payments, refunds and taxes</h2><p>Payments are handled by the selected payment provider or app store. Refund requests are governed by applicable consumer law and the rules of that payment channel. A refunded, reversed or disputed direct payment can suspend the corresponding paid app entitlement. Nothing in these terms removes rights that cannot legally be waived. Taxes may be collected where required.</p></section>
            <section><h2>10. Prohibited conduct</h2><p>You may not misuse the app to access unauthorized content, circumvent access controls, distribute private signing material, interfere with the service, reverse engineer protected activation mechanisms where prohibited, or make misleading claims that Target IPTV supplies your content subscription.</p></section>
            <section><h2>11. Availability and liability</h2><p>The application is provided on an “as available” basis. To the extent permitted by law, Target IPTV is not responsible for outages, provider conduct, lost third-party subscriptions, unlawful user content or indirect losses. Mandatory statutory warranties remain unaffected.</p></section>
            <section><h2>12. Changes and contact</h2><p>The terms may be updated when features, payment channels or legal requirements change. The current date appears above. Questions can be sent through the <Link className="text-link" href="/contact">Contact & Support page</Link>.</p></section>
          </div>
        </article>
      </div>
    </main>
  );
}
