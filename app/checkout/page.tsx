"use client";

export default function CheckoutPage() {
  const handleCheckout = async () => {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ plan: "lifetime" }),
    });

    const data = await response.json();

    if (data.url) {
      window.location.href = data.url;
    } else {
      alert("Stripe checkout error");
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6">
      <section className="w-full max-w-2xl rounded-[32px] border border-white/10 bg-zinc-950 p-10 shadow-2xl">
        <a href="/" className="text-red-400 font-semibold">
          ← Back to home
        </a>

        <h1 className="mt-8 text-5xl font-black">
          TARGET IPTV Checkout
        </h1>

        <div className="mt-10 rounded-3xl border border-white/10 bg-black p-8">
          <h2 className="text-2xl font-bold">
            Lifetime App Activation
          </h2>

          <p className="mt-6 text-5xl font-black text-red-500">
            €15
          </p>

          <p className="mt-5 text-white/70">
            App license only. IPTV content is not included.
          </p>

          <button
            onClick={handleCheckout}
            className="mt-8 w-full rounded-2xl bg-red-600 px-6 py-4 font-bold text-white transition hover:bg-red-700"
          >
            Continue to Stripe
          </button>
        </div>
      </section>
    </main>
  );
}