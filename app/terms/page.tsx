export default function TermsPage() {
  return (
    <main className="min-h-screen bg-black px-6 py-12 text-white">
      <section className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-zinc-950 p-8">
        <a href="/" className="text-red-400 font-semibold">
          ← Back to home
        </a>

        <h1 className="mt-8 text-5xl font-black text-red-500">
          Terms of Service
        </h1>

        <p className="mt-4 text-white/50">
          Last updated: May 2026
        </p>

        <div className="mt-10 space-y-6 text-lg leading-8 text-white/75">
          <p>
            TARGET IPTV is a media player application only.
          </p>

          <p>
            TARGET IPTV does not provide, host, distribute, or stream any TV
            channels, movies, series, or copyrighted media content.
          </p>

          <p>
            Users are fully responsible for the content they access using their
            own playlists, Xtream Codes accounts, or M3U sources.
          </p>

          <p>
            Users must comply with all local copyright laws and regulations in
            their country.
          </p>

          <p>
            TARGET IPTV is provided "as is" without warranties of any kind.
          </p>

          <p>
            By using TARGET IPTV, you agree to these Terms of Service.
          </p>
        </div>
      </section>
    </main>
  );
}
