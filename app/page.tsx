import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const appDownloadUrl = process.env.NEXT_PUBLIC_APP_DOWNLOAD_URL ?? "/contact";

type IconName =
  | "bolt"
  | "layout"
  | "film"
  | "guide"
  | "profile"
  | "remote"
  | "server"
  | "screen"
  | "shield"
  | "check"
  | "play"
  | "arrow";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    bolt: <path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z" />,
    layout: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M9 3v18M9 9h12" /></>,
    film: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4" /></>,
    guide: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4M16 3v4M3 10h18M8 14h2M14 14h2M8 18h2" /></>,
    profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    remote: <><rect x="7" y="2" width="10" height="20" rx="4" /><circle cx="12" cy="7" r="2" /><path d="M10 13h4M10 17h4" /></>,
    server: <><rect x="3" y="4" width="18" height="6" rx="2" /><rect x="3" y="14" width="18" height="6" rx="2" /><path d="M7 7h.01M7 17h.01M11 7h7M11 17h7" /></>,
    screen: <><rect x="2" y="4" width="20" height="14" rx="3" /><path d="M8 22h8M12 18v4" /></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-5" />,
    check: <path d="m5 12 4 4L19 6" />,
    play: <path d="m9 7 8 5-8 5V7Z" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  };

  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function Brand() {
  return (
    <span className="brand" aria-label="Target IPTV Player">
      <span className="brand__mark" aria-hidden="true"><span /></span>
      <span className="brand__copy"><strong>TARGET</strong><small>IPTV PLAYER</small></span>
    </span>
  );
}

const features = [
  { icon: "bolt" as IconName, title: "Instant live playback", copy: "Fast Zap, hardware acceleration, adaptive startup profiles and automatic stream fallbacks keep channel changes quick." },
  { icon: "layout" as IconName, title: "Three live layouts", copy: "Choose Modern, Normal or Klassiker. Groups, channels and preview adapt intelligently to every screen size." },
  { icon: "film" as IconName, title: "Movies & series", copy: "Responsive catalogs, search, watch progress, Continue Watching and resilient partial loading for large libraries." },
  { icon: "guide" as IconName, title: "EPG, catch-up & timeshift", copy: "A four-hour timeline, current and next programs, reminders and catch-up controls when your source supports them." },
  { icon: "profile" as IconName, title: "Profiles & parental control", copy: "Separate favorites, history and channel order for every profile, with child profiles and hidden categories." },
  { icon: "remote" as IconName, title: "TV-first control", copy: "Remote, keyboard, mouse and touch navigation, plus a secure phone remote and native media-key support." },
];

const sources = [
  ["Xtream Codes", "Server URL, username and password"],
  ["M3U / M3U8 URL", "Load your remote playlist link"],
  ["Local M3U file", "Open a playlist stored on your device"],
  ["Stalker Portal", "Connect a compatible portal and MAC"],
  ["MAG / MAC Portal", "Portal playback with supported devices"],
  ["Direct Stream", "HTTP(S), RTMP(S), RTSP, UDP, RTP or SRT"],
];

const themes = [
  { className: "theme-preview--crimson", name: "Crimson Pulse", description: "Deep black glass, scarlet energy and the signature Target glow.", colors: ["#ff2448", "#7f071d", "#070205"] },
  { className: "theme-preview--violet", name: "Violet Signal", description: "Velvet violet lighting crossed with cinematic red highlights.", colors: ["#ff365f", "#7a45ff", "#03020a"] },
  { className: "theme-preview--sapphire", name: "Sapphire Grid", description: "Midnight blue panels, crisp sapphire edges and subtle red focus.", colors: ["#278dff", "#ff2d50", "#01050c"] },
  { className: "theme-preview--ember", name: "Ember Gold", description: "Warm ember depth with premium amber controls and red motion.", colors: ["#ff3d36", "#ffb34d", "#080301"] },
];

export default function Home() {
  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="site-backdrop" aria-hidden="true"><div className="site-grid" /><div className="site-orb site-orb--red" /><div className="site-orb site-orb--violet" /></div>

      <header className="site-header">
        <div className="site-container site-header__inner">
          <Link href="/" className="site-header__brand"><Brand /></Link>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#features">Features</a><a href="#sources">Sources</a><a href="#themes">Themes</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
          </nav>
          <div className="site-header__actions">
            <Link className="button button--small button--ghost site-header__account" href="/account">حسابي</Link>
            <a className="button button--small button--ghost" href={appDownloadUrl}>Download <Icon name="arrow" size={17} /></a>
          </div>
        </div>
      </header>

      <main id="main-content">
        <section className="hero">
          <div className="site-container hero__inner">
            <div className="hero__copy">
              <div className="eyebrow"><span className="eyebrow__dot" />Target IPTV Player 2.5.24</div>
              <h1>One player.<span> Every screen.</span><em>Your sources.</em></h1>
              <p className="hero__lead">A fast, cinematic IPTV player for the playlists and server access you already own—built for live TV, movies and series without locking you into one provider.</p>
              <div className="hero__actions">
                <a className="button button--primary" href={appDownloadUrl}><Icon name="play" />Download the player</a>
                <a className="button button--ghost" href="#pricing">Start 7-day trial <Icon name="arrow" size={18} /></a>
              </div>
              <div className="hero__proof">
                <span><Icon name="check" size={17} /> No channels included</span><span><Icon name="check" size={17} /> No auto-renewal</span><span><Icon name="check" size={17} /> Your data stays yours</span>
              </div>
            </div>

            <div className="hero__visual" aria-label="Target IPTV Player interface preview">
              <div className="app-window">
                <div className="app-window__bar"><Brand /><div className="app-window__status"><span>SERVER ACTIVE</span><strong>21:02</strong></div></div>
                <div className="app-window__content">
                  <aside className="app-sidebar">
                    <div className="app-sidebar__profile"><span className="profile-avatar"><Icon name="profile" size={19} /></span><span><small>WELCOME BACK</small><strong>My Profile</strong></span></div>
                    {[["Favorites", "14"], ["Live TV", "862"], ["Movies", "4.2K"], ["Series", "728"]].map(([label, count], index) => <div className={`app-sidebar__item ${index === 1 ? "is-active" : ""}`} key={label}><span>{label}</span><small>{count}</small></div>)}
                  </aside>
                  <div className="app-stage">
                    <div className="app-stage__topline"><div><small>LIVE TV</small><strong>Modern layout</strong></div><span className="live-pill"><i /> LIVE</span></div>
                    <div className="live-workspace">
                      <div className="live-workspace__groups"><small>GROUPS</small><span className="is-active">All channels <b>862</b></span><span>News <b>42</b></span><span>Sports <b>68</b></span><span>Entertainment <b>113</b></span></div>
                      <div className="live-workspace__channels"><small>CHANNELS</small>{["Target One", "World News", "Arena HD", "Cinema 4K"].map((channel, index) => <span className={index === 0 ? "is-active" : ""} key={channel}><i>{index + 1}</i><b>{channel}</b><em>{index === 0 ? "NOW" : "HD"}</em></span>)}</div>
                      <div className="live-workspace__player"><div className="player-grid" /><div className="player-glow" /><span className="player-target"><i /></span><div className="player-copy"><small>NOW PLAYING</small><strong>Target One</strong></div><div className="player-controls"><span>＋</span><span>⏮</span><b>▶</b><span>⏭</span><span>⋯</span></div></div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="visual-chip visual-chip--fast"><Icon name="bolt" size={18} /><span><small>FAST ZAP</small><strong>Instant channel start</strong></span></div>
              <div className="visual-chip visual-chip--safe"><Icon name="shield" size={18} /><span><small>PRIVATE</small><strong>User-provided sources</strong></span></div>
            </div>
          </div>

          <div className="site-container hero-stats">
            <div><strong>7 days</strong><span>Free full trial</span></div><div><strong>6 source types</strong><span>From Xtream to direct streams</span></div><div><strong>3 live layouts</strong><span>Modern, Normal, Klassiker</span></div><div><strong>All screens</strong><span>Phone, TV, tablet and desktop</span></div>
          </div>
        </section>

        <section className="section section--experience">
          <div className="site-container">
            <div className="section-heading section-heading--split"><div><span className="kicker">THE CURRENT PLAYER</span><h2>Built around the way you actually watch.</h2></div><p>From a fast hover preview on TV to a compact portrait layout on mobile, every interaction is tuned to the screen in front of you.</p></div>
            <div className="experience-grid">
              <article className="experience-card experience-card--wide">
                <div><span className="card-index">01 / LIVE</span><h3>Move through channels without waiting.</h3><p>Modern mode keeps groups, channels and playback visible together. Normal and Klassiker open the group and automatically start its first available channel.</p><ul className="inline-checks"><li><Icon name="check" size={16} /> Automatic playback</li><li><Icon name="check" size={16} /> Favorites everywhere</li><li><Icon name="check" size={16} /> Channel ordering</li></ul></div>
                <div className="layout-stack" aria-hidden="true"><div className="layout-panel"><span /><span /><span /></div><div className="layout-panel layout-panel--middle"><span /><span /><span /></div><div className="layout-panel layout-panel--front"><i>▶</i><b>MODERN</b></div></div>
              </article>
              <article className="experience-card"><span className="card-index">02 / CONTROL</span><div className="remote-art" aria-hidden="true"><span><Icon name="remote" size={56} /></span><i /><i /><i /></div><h3>Designed for the sofa.</h3><p>Directional focus, channel numbers, media keys and secure phone remote sessions.</p></article>
              <article className="experience-card"><span className="card-index">03 / MULTIVIEW</span><div className="multiview-art" aria-hidden="true"><span className="is-active" /><span /><span /><span /></div><h3>One, two or four views.</h3><p>Follow multiple authorized streams with a single active audio source.</p></article>
            </div>
          </div>
        </section>

        <section className="section" id="features">
          <div className="site-container">
            <div className="section-heading"><span className="kicker">FEATURES</span><h2>A complete player, not another empty shell.</h2><p>Purpose-built playback, organization and accessibility features work together across live TV, movies and series.</p></div>
            <div className="feature-grid">{features.map((feature, index) => <article className="feature-card" key={feature.title}><div className="feature-card__top"><span className="feature-icon"><Icon name={feature.icon} /></span><small>0{index + 1}</small></div><h3>{feature.title}</h3><p>{feature.copy}</p></article>)}</div>
          </div>
        </section>

        <section className="section section--sources" id="sources">
          <div className="site-container sources-layout">
            <div className="sources-copy"><span className="kicker">YOUR SOURCE, YOUR CHOICE</span><h2>Connect without changing providers.</h2><p>Target IPTV Player does not sell channels or media subscriptions. It gives you one polished interface for server or playlist access you are legally authorized to use.</p><div className="legal-note"><Icon name="shield" /><span><strong>Player license only</strong><small>App activation never includes IPTV content.</small></span></div></div>
            <div className="source-grid">{sources.map(([title, copy], index) => <article className="source-card" key={title}><span><Icon name="server" size={19} /></span><div><h3>{title}</h3><p>{copy}</p></div><small>{String(index + 1).padStart(2, "0")}</small></article>)}</div>
          </div>
        </section>

        <section className="section section--platforms">
          <div className="site-container platform-panel">
            <div className="platform-panel__copy"><span className="kicker">MULTI-PLATFORM</span><h2>From pocket to living room.</h2><p>The responsive interface scales from touch-first mobile layouts to remote-first TV screens and precise desktop controls.</p></div>
            <div className="platform-art" aria-hidden="true"><span className="device device--tv"><i /></span><span className="device device--tablet"><i /></span><span className="device device--phone"><i /></span></div>
            <div className="platform-list">{[["Android & Google TV", "Remote-first big screen UI"], ["Android phones & tablets", "Adaptive touch navigation"], ["iPhone & iPad", "Mobile and tablet layouts"], ["macOS", "Desktop playback and mini-player"], ["Windows & Linux", "Keyboard and media controls"], ["Web", "Browser playback where CORS permits"]].map(([name, copy]) => <div key={name}><Icon name="screen" size={18} /><span><strong>{name}</strong><small>{copy}</small></span></div>)}</div>
          </div>
        </section>

        <section className="section" id="themes">
          <div className="site-container">
            <div className="section-heading section-heading--split"><div><span className="kicker">SIGNATURE THEMES</span><h2>Match the player to your room.</h2></div><p>Four new themes translate the website&apos;s layered grid, glowing targets and cinematic glass into the app while keeping the 3D section icons unchanged.</p></div>
            <div className="theme-grid">{themes.map((theme) => <article className="theme-card" key={theme.name}><div className={`theme-preview ${theme.className}`}><div className="theme-preview__grid" /><div className="theme-preview__rail"><span /><span className="is-active" /><span /><span /></div><div className="theme-preview__screen"><span className="theme-preview__target"><i /></span><div><small>NOW PLAYING</small><b>{theme.name}</b></div></div></div><div className="theme-card__body"><div><h3>{theme.name}</h3><p>{theme.description}</p></div><span className="swatches">{theme.colors.map((color) => <i key={color} style={{ background: color }} />)}</span></div></article>)}</div>
          </div>
        </section>

        <section className="section section--pricing" id="pricing">
          <div className="site-container">
            <div className="section-heading"><span className="kicker">APP ACTIVATION</span><h2>Try everything. Activate only if it fits.</h2><p>These plans activate the Target IPTV Player application only. No playlist, provider account, channels, movies or series are included.</p></div>
            <div className="pricing-grid">
              <article className="price-card price-card--trial"><div className="price-card__label">FREE TRIAL</div><h3>Seven days</h3><div className="price"><span>€</span>0</div><p>Full app experience on first launch. No payment details and no automatic charge.</p><a className="button button--ghost" href={appDownloadUrl}>Download app <Icon name="arrow" size={18} /></a></article>
              <article className="price-card price-card--featured"><div className="price-card__badge">MOST FLEXIBLE</div><div className="price-card__label">YEARLY</div><h3>365-day activation</h3><div className="price"><span>€</span>5</div><p>A fixed one-year app entitlement bound to your activation device. It does not renew automatically.</p><Link className="button button--primary" href="/checkout?plan=yearly">Choose yearly <Icon name="arrow" size={18} /></Link></article>
              <article className="price-card"><div className="price-card__label">LIFETIME</div><h3>Lifetime activation</h3><div className="price"><span>€</span>15</div><p>A one-time app activation for the registered device, with no recurring app-license payment.</p><Link className="button button--ghost" href="/checkout?plan=lifetime">Choose lifetime <Icon name="arrow" size={18} /></Link></article>
            </div>
            <div className="activation-flow">{[["1", "Install the player", "Your seven-day trial starts on first launch."], ["2", "Choose a plan in the app", "The player opens checkout with a secure device link."], ["3", "Pay with Stripe", "Choose the fixed yearly or lifetime app license."], ["4", "Return to the player", "The signed license is verified and applied automatically."]].map(([number, title, copy]) => <div key={number}><span>{number}</span><p><strong>{title}</strong><small>{copy}</small></p></div>)}</div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="site-container faq-layout">
            <div className="section-heading"><span className="kicker">FAQ</span><h2>Clear answers before you start.</h2><p>Need help with your activation or the app? The support address is available on the contact page.</p><Link className="text-link" href="/contact">Contact support <Icon name="arrow" size={17} /></Link></div>
            <div className="faq-grid">{[["Does Target IPTV include channels?", "No. Target IPTV is a player only. You must obtain lawful playlist or server access independently from an authorized provider."], ["Will the yearly plan renew automatically?", "No. It is a fixed 365-day app activation. You choose whether to buy another activation after it expires."], ["Can I activate a friend or family device?", "Yes. The owner can issue a manual yearly or lifetime activation for a specific Device Key using the separate private admin tool."], ["Does one activation cover every device?", "Activations are device-bound unless the applicable store platform provides a restorable purchase for the same account."], ["What happens when the app license expires?", "Your saved servers, favorites and settings remain on the device. Playback unlocks again after a valid activation is applied."], ["Why might the web player reject a source?", "Browsers enforce CORS and codec restrictions. Mobile, TV and desktop builds support more network and media formats."]].map(([question, answer]) => <details key={question}><summary>{question}<span>＋</span></summary><p>{answer}</p></details>)}</div>
          </div>
        </section>

        <section className="account-promo-section">
          <div className="site-container account-promo">
            <div className="account-promo__visual"><span className="account-promo__avatar">T</span><div><small>PERSONAL CONTROL CENTER</small><strong>Your devices</strong><strong>Your playlists</strong><strong>Your account</strong></div></div>
            <div className="account-promo__copy"><span className="kicker">YOUR PLAYER, YOUR SETUP</span><h2>Manage your sources from one secure account.</h2><p>Save your devices, keep several Xtream or M3U connections together, and update or remove a server whenever you need.</p><Link className="button button--primary" href="/account">Open my account <Icon name="arrow" size={18} /></Link></div>
          </div>
        </section>

        <section className="final-cta"><div className="site-container final-cta__inner"><div className="final-cta__target" aria-hidden="true"><i /></div><div><span className="kicker">READY WHEN YOU ARE</span><h2>Bring your screen to life.</h2><p>Download Target IPTV Player, start the full seven-day trial and connect only the sources you are authorized to use.</p></div><a className="button button--primary" href={appDownloadUrl}>Download Target IPTV <Icon name="arrow" size={18} /></a></div></section>
      </main>

      <footer className="site-footer">
        <div className="site-container site-footer__grid"><div><Brand /><p>A premium multi-platform player for lawful user-provided IPTV sources.</p></div><div><strong>PRODUCT</strong><a href="#features">Features</a><a href="#sources">Sources</a><a href="#themes">Themes</a><a href="#pricing">Pricing</a></div><div><strong>SUPPORT</strong><Link href="/account">My Account</Link><Link href="/contact">Contact</Link><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms">Terms of Service</Link></div><div><strong>IMPORTANT</strong><p>Target IPTV Player does not provide, sell or endorse any IPTV subscription or media content.</p></div></div>
        <div className="site-container site-footer__bottom"><span>© 2026 Target IPTV Player</span><span>Player license only · Content not included</span></div>
      </footer>
    </div>
  );
}
