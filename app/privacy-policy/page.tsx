import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy Policy", description: "Privacy information for Target IPTV Player and its website.", alternates: { canonical: "/privacy-policy" } };

function Brand() {
  return <span className="brand"><span className="brand__mark" aria-hidden="true"><span /></span><span className="brand__copy"><strong>TARGET</strong><small>IPTV PLAYER</small></span></span>;
}

export default function PrivacyPolicyPage() {
  return (
    <main className="subpage-shell">
      <div className="subpage-wrap">
        <div className="subpage-topbar"><Link href="/"><Brand /></Link><Link className="back-link" href="/">← Back to home</Link></div>
        <article className="subpage-card">
          <span className="subpage-card__eyebrow">LEGAL</span><h1>Privacy Policy</h1><p className="lead">This policy explains what Target IPTV Player and this website handle. The player is designed around user-provided sources and local device storage.</p><p className="legal-date">Last updated: December 28, 2026</p>
          <div className="legal-content">
            <section><h2>1. Scope</h2><p>This policy applies to the Target IPTV Player application, this product website, app-activation checkout and support communication. Target IPTV Player is an independent media player and does not provide or sell IPTV subscriptions or audiovisual content.</p></section>
            <section><h2>2. Data stored by the app</h2><p>The app can store settings, profiles, favorites, viewing progress, category choices, channel ordering, reminders, diagnostics, server profiles and activation state on your device. Passwords and other sensitive server fields use the secure storage facilities available on the operating system.</p></section>
            <section><h2>3. User-provided sources</h2><p>When you add a playlist, portal or server, the app connects to the address you provided in order to load and play authorized content. Target IPTV does not receive or operate that third-party service. Its operator may process requests under its own privacy policy.</p></section>
            <section><h2>4. Website checkout</h2><p>For direct app activation, this website sends the selected plan, Target IPTV Device Key and a random installation claim token to Stripe with the payment session. Stripe processes payment and receipt information under its own privacy terms. The Device Key and claim token match a paid order to the correct app installation; they are not IPTV account credentials. Do not enter an IPTV password in checkout.</p></section>
            <section><h2>5. Website accounts and playlist manager</h2><p>If you create a website account, we store your display name, email address and a salted password hash. We do not store your password in readable form. If you add devices, we store the Device Key you enter, device name, platform, model, optional MAC address and notes. If you add playlist sources, we store the source name and type plus the connection details you enter, such as Xtream server URL, username, password, M3U URL and EPG URL. Server credentials and playlist URLs are encrypted with AES-256-GCM before being saved in a private Vercel Blob store. The website decrypts those values only when needed to show the authenticated account owner their saved connection details. Passwords are not included in the playlist-list API response.</p><p>Account records are used to provide sign-in and device/playlist management. They are not an IPTV subscription and do not give Target IPTV access to, or ownership of, the content offered by your provider. Website account records remain until you request deletion through support. The website currently does not provide self-service password reset or account deletion. We use Vercel hosting and private storage to operate the account service; those providers process data as infrastructure service providers.</p><p>Device Keys are entered by the account owner. Adding a key records it in the account but does not, by itself, prove cryptographic possession of that device.</p></section>
            <section><h2>6. Store purchases</h2><p>Purchases made through Apple App Store or Google Play are processed by the relevant store. Target IPTV receives only the purchase or entitlement information needed to unlock or restore the app, subject to the platform&apos;s rules.</p></section>
            <section><h2>7. Diagnostics and transfers</h2><p>Crash recovery reports are kept locally in a limited, sanitized form. Optional backup-transfer packages can include preferences, profiles and library organization, but are designed to exclude passwords, PINs, device identifiers and activation secrets. Features such as Phone Remote operate only when started by the user.</p></section>
            <section><h2>8. Sharing and sale</h2><p>We do not sell personal data. Information may be handled by a payment platform or app store when you choose that service, or disclosed when required by applicable law. This website does not include advertising trackers in the provided source code.</p></section>
            <section><h2>9. Retention and your choices</h2><p>You can clear cache, watch history, favorites and locally stored app data using app controls or operating-system data controls. Payment providers retain transaction and activation-matching metadata according to their legal obligations and configured retention. For questions about support messages or direct activation records, contact the address on the support page.</p></section>
            <section><h2>10. Security and children</h2><p>Reasonable technical safeguards are used, but no device or internet transmission is risk-free. Child profiles are a local parental-control feature; the service is not designed to knowingly collect children&apos;s personal payment information.</p></section>
            <section><h2>11. Contact</h2><p>For a privacy question, use the email shown on the <Link className="text-link" href="/contact">Contact & Support page</Link>.</p></section>
          </div>
        </article>
      </div>
    </main>
  );
}
