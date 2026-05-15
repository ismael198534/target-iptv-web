export default function SuccessPage() {
  return (
    <main className="min-h-screen bg-black px-6 py-24 text-white">
      <div className="mx-auto max-w-3xl rounded-[3rem] border border-green-500/20 bg-white/5 p-10 text-center">
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-green-500/20 text-6xl">
          ✓
        </div>

        <h1 className="mt-10 text-5xl font-black text-green-400">
          Payment Successful
        </h1>

        <p className="mt-6 text-lg leading-8 text-zinc-300">
          Thank you for purchasing TARGET IPTV. Your payment was completed successfully.
        </p>

        <a
          href="/"
          className="mt-10 inline-flex rounded-2xl bg-red-600 px-8 py-4 text-lg font-black hover:bg-red-700"
        >
          Back to Home
        </a>
      </div>
    </main>
  );
}
