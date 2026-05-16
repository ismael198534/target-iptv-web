export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-black px-6 py-12 text-white">
      <section className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-zinc-950 p-8">
        <a href="/" className="text-red-400 font-semibold">← Back to home</a>

        <h1 className="mt-8 text-5xl font-black text-red-500">
          Privacy Policy
        </h1>

        <p className="mt-4 text-white/50">Last updated: May 2026</p>

        <div className="mt-10 space-y-6 text-lg leading-8 text-white/75">
          <p>TARGET IPTV respects your privacy.</p>

          <p>
            TARGET IPTV does not host, provide, sell, or distribute any media
            content, TV channels, movies, series, or live streams.
          </p>

          <p>
            Users are responsible for providing their own legal playlists,
            Xtream Codes accounts, M3U links, or media sources.
          </p>

          <p>
            The app may store local preferences, favorites, playback progress,
            language settings, and continue watching data on the user device.
          </p>

          <p>
            No personal streaming content is collected, sold, or shared with
            third parties.
          </p>

          <p>
            TARGET IPTV may use Firebase, Stripe, or analytics services for
            activation, payments, app stability, and service improvement.
          </p>

          <p>By using TARGET IPTV, you agree to this Privacy Policy.</p>
        </div>
      </section>
    </main>
  );
}
