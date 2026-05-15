export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-black text-white">
      {/* NAVBAR */}
      <header className="fixed left-0 top-0 z-50 w-full border-b border-white/10 bg-black/50 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <a href="#" className="text-2xl font-black tracking-widest text-red-500">
            TARGET IPTV
          </a>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-zinc-300 md:flex">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>

            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>

            <a href="#download" className="transition hover:text-white">
              Download
            </a>

            <a
              href="#pricing"
              className="rounded-xl bg-red-600 px-5 py-2 text-white transition hover:bg-red-700"
            >
              Get Activation
            </a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden px-6 pb-28 pt-40">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.22),transparent_40%)]" />

        <div className="relative mx-auto max-w-7xl text-center">
          <div className="mb-6 inline-flex rounded-full border border-red-500/20 bg-red-500/10 px-5 py-2 text-sm font-semibold text-red-300">
            PREMIUM IPTV PLATFORM
          </div>

          <h1 className="mx-auto max-w-5xl bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-6xl font-black tracking-tight text-transparent md:text-8xl">
            TARGET IPTV
          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-lg leading-8 text-zinc-400 md:text-2xl">
            Modern IPTV player designed for users who already own their IPTV subscription, Xtream account, or M3U playlist.
          </p>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#download"
              className="rounded-2xl bg-red-600 px-10 py-5 text-lg font-bold transition hover:scale-105 hover:bg-red-700"
            >
              Download App
            </a>

            <a
              href="#pricing"
              className="rounded-2xl border border-white/15 bg-white/5 px-10 py-5 text-lg font-bold transition hover:bg-white/10"
            >
              Buy Activation
            </a>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-4 text-sm text-zinc-500">
            <span>Xtream Codes</span>
            <span>•</span>
            <span>M3U Playlist</span>
            <span>•</span>
            <span>Android TV</span>
            <span>•</span>
            <span>4K Streaming</span>
          </div>

          <div className="mx-auto mt-16 grid max-w-4xl gap-4 sm:grid-cols-3">
            {[
              ["4K", "Ultra HD Ready"],
              ["24/7", "Player Experience"],
              ["2", "Playlist Formats"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl"
              >
                <div className="text-4xl font-black text-red-500">
                  {value}
                </div>
                <div className="mt-2 text-sm font-semibold text-zinc-400">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* APP PREVIEW */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-[3rem] border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-red-600/10 backdrop-blur-2xl md:p-6">
            <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-red-600/20 blur-3xl" />
            <div className="absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-red-500/10 blur-3xl" />

            <div className="relative rounded-[2rem] border border-white/10 bg-zinc-950 p-6 md:p-8">
              <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.3em] text-red-400">
                    App Preview
                  </p>
                  <h2 className="mt-3 text-3xl font-black md:text-4xl">
                    Premium streaming dashboard
                  </h2>
                </div>

                <div className="inline-flex w-fit rounded-full bg-red-600 px-4 py-2 text-sm font-black">
                  LIVE UI
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-[1fr_2fr]">
                <div className="rounded-3xl border border-white/10 bg-black/40 p-5">
                  <div className="mb-4 text-sm font-bold text-zinc-500">
                    MAIN MENU
                  </div>

                  <div className="space-y-3">
                    {["Favorite Channels", "Live TV", "Movies", "Series"].map((item) => (
                      <div
                        key={item}
                        className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 font-bold text-zinc-200"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-black/30 p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-2xl font-black">
                        Continue Watching
                      </h3>
                      <p className="mt-1 text-sm text-zinc-500">
                        Fast access to your own IPTV content.
                      </p>
                    </div>

                    <div className="rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-300">
                      4K READY
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    {["Live Sports", "Movie Night", "Family Series"].map((item) => (
                      <div key={item} className="rounded-2xl bg-zinc-900 p-4">
                        <div className="mb-4 h-36 rounded-xl bg-gradient-to-br from-red-600/80 via-red-950 to-zinc-950" />
                        <div className="font-bold">{item}</div>
                        <div className="mt-1 text-sm text-zinc-500">Your playlist source</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-t border-white/10 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <div className="mb-4 inline-flex rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
              SIMPLE SETUP
            </div>

            <h2 className="text-4xl font-black md:text-5xl">
              Start streaming in three steps
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
              TARGET IPTV is built to be simple: activate the app, add your own IPTV source, and enjoy a premium interface.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              ["01", "Install the app", "Download TARGET IPTV on your supported device and open the application."],
              ["02", "Activate license", "Buy an app activation plan to unlock the premium player experience."],
              ["03", "Add your source", "Sign in with your own Xtream Codes account or add your M3U playlist."],
            ].map(([number, title, desc]) => (
              <div
                key={title}
                className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl transition hover:-translate-y-2 hover:border-red-500/40"
              >
                <div className="mb-6 text-5xl font-black text-red-500/40">
                  {number}
                </div>

                <h3 className="text-2xl font-black">
                  {title}
                </h3>

                <p className="mt-4 leading-7 text-zinc-400">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="border-t border-white/10 bg-zinc-950 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-black md:text-5xl">
              Built for Premium Streaming
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
              Elegant design, fast playback, and support for your own IPTV sources.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              [
                "Fast IPTV Player",
                "Optimized streaming experience for modern smart devices.",
              ],
              [
                "Xtream + M3U Support",
                "Connect your own IPTV provider easily.",
              ],
              [
                "Modern Interface",
                "Netflix-inspired cinematic UI experience.",
              ],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="rounded-3xl border border-white/10 bg-white/5 p-8 transition hover:-translate-y-2 hover:border-red-500/40"
              >
                <div className="mb-5 h-12 w-12 rounded-2xl bg-red-600/20" />

                <h3 className="text-2xl font-black">{title}</h3>

                <p className="mt-4 leading-7 text-zinc-400">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SUPPORTED DEVICES */}
      <section className="border-t border-white/10 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <div className="mb-4 inline-flex rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
              MULTI DEVICE
            </div>

            <h2 className="text-4xl font-black md:text-5xl">
              Built for all your screens
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
              TARGET IPTV is designed for a premium experience across smart TVs, mobile devices, tablets, and desktop screens.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Android TV", "Optimized for remote control navigation and big screens."],
              ["Smart TV", "Clean layout for living room entertainment."],
              ["Mobile & Tablet", "Smooth responsive UI for smaller devices."],
              ["Desktop", "Modern web-style experience for larger screens."],
            ].map(([title, desc]) => (
              <div
                key={title}
                className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-xl transition hover:-translate-y-2 hover:border-red-500/40"
              >
                <div className="mb-6 h-14 w-14 rounded-2xl bg-gradient-to-br from-red-600/50 to-zinc-900" />

                <h3 className="text-xl font-black">
                  {title}
                </h3>

                <p className="mt-3 leading-7 text-zinc-400">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-16 text-center">
            <h2 className="text-4xl font-black md:text-5xl">
              App Activation
            </h2>

            <p className="mt-4 text-zinc-400">
              IPTV subscription is NOT included.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
              <h3 className="text-3xl font-black">
                Yearly
              </h3>

              <div className="mt-6 text-5xl font-black">
                €5
              </div>

              <ul className="mt-8 space-y-4 text-zinc-300">
                <li>✓ IPTV Player Access</li>
                <li>✓ Xtream + M3U</li>
                <li>✓ Future Updates</li>
              </ul>

              <a
                href="/checkout?plan=yearly"
                className="mt-10 block w-full rounded-2xl bg-red-600 py-4 text-center font-bold hover:bg-red-700"
              >
                Buy Yearly
              </a>
            </div>

            <div className="relative rounded-3xl border border-red-500/40 bg-red-950/20 p-8">
              <div className="absolute right-5 top-5 rounded-full bg-red-600 px-4 py-1 text-xs font-black">
                BEST VALUE
              </div>

              <h3 className="text-3xl font-black">
                Lifetime
              </h3>

              <div className="mt-6 text-5xl font-black">
                €15
              </div>

              <ul className="mt-8 space-y-4 text-zinc-300">
                <li>✓ Lifetime Access</li>
                <li>✓ Premium Updates</li>
                <li>✓ Priority Support</li>
              </ul>

              <a
                href="/checkout?plan=lifetime"
                className="mt-10 block w-full rounded-2xl bg-red-600 py-4 text-center font-bold hover:bg-red-700"
              >
                Buy Lifetime
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* DOWNLOAD */}
      <section id="download" className="border-t border-white/10 px-6 py-24">
        <div className="mx-auto max-w-5xl rounded-[3rem] border border-white/10 bg-white/5 p-10 text-center backdrop-blur-2xl md:p-14">
          <div className="mb-4 inline-flex rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300">
            APP DOWNLOAD
          </div>

          <h2 className="text-4xl font-black md:text-5xl">
            Ready to use TARGET IPTV?
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-zinc-400">
            Download the app, activate your license, and add your own legal IPTV subscription, Xtream account, or M3U playlist.
          </p>

          <a
            href="/checkout?plan=lifetime"
            className="mt-10 inline-flex rounded-2xl bg-red-600 px-10 py-5 text-lg font-black transition hover:scale-105 hover:bg-red-700"
          >
            Get App Access
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/10 bg-zinc-950 px-6 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-14 text-center">
            <h2 className="text-4xl font-black md:text-5xl">
              Frequently Asked Questions
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-zinc-400">
              Clear answers before activating TARGET IPTV.
            </p>
          </div>

          <div className="space-y-5">
            {[
              [
                "Does TARGET IPTV include channels?",
                "No. TARGET IPTV is only an IPTV player app. Users must add their own legal IPTV subscription or playlist.",
              ],
              [
                "Which formats are supported?",
                "The app is designed for Xtream Codes accounts and M3U playlists.",
              ],
              [
                "What do I buy from this website?",
                "You buy the application activation/license only. IPTV content or subscriptions are not included.",
              ],
            ].map(([question, answer]) => (
              <div
                key={question}
                className="rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-xl"
              >
                <h3 className="text-xl font-black text-white">
                  {question}
                </h3>
                <p className="mt-3 leading-7 text-zinc-400">
                  {answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEGAL NOTICE */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-5xl rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-6 text-center text-sm leading-7 text-yellow-100">
          TARGET IPTV is a standalone IPTV player application. We do not provide TV channels, movies, series, playlists, or IPTV subscriptions. Users must use their own legal IPTV subscription or playlist.
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          <div>
            <div className="text-2xl font-black tracking-widest text-red-500">
              TARGET IPTV
            </div>
            <p className="mt-2 text-sm text-zinc-500">
              Premium IPTV Player App © 2026 — App license only, IPTV content not included.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-zinc-400">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#pricing" className="transition hover:text-white">
              Pricing
            </a>
            <a href="#download" className="transition hover:text-white">
              Download
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}