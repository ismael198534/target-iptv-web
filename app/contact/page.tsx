export default function ContactPage() {
  return (
    <main className="min-h-screen bg-black px-6 py-12 text-white">
      <section className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-zinc-950 p-8">
        <a href="/" className="text-red-400 font-semibold">← Back to home</a>

        <h1 className="mt-8 text-5xl font-black text-red-500">
          Contact & Support
        </h1>

        <p className="mt-4 text-white/60">
          Need help with TARGET IPTV? Contact us anytime.
        </p>

        <div className="mt-10 space-y-6 text-lg leading-8 text-white/75">
          <p>
            For support, activation, billing, or app-related questions, please contact:
          </p>

          <p className="rounded-2xl border border-white/10 bg-black p-5 text-red-400">
            ismael.almohimed@hotmail.com
          </p>

          <p>
            TARGET IPTV is an IPTV player only. We do not provide channels,
            subscriptions, movies, series, or streaming content.
          </p>
        </div>
      </section>
    </main>
  );
}
