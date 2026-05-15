type CheckoutPageProps = {
  searchParams: Promise<{
    plan?: string;
  }>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const params = await searchParams;
  const selectedPlan = params.plan === "yearly" ? "yearly" : "lifetime";
  const isYearly = selectedPlan === "yearly";

  return (
    <main className="min-h-screen bg-black px-6 py-24 text-white">
      <div className="mx-auto max-w-3xl rounded-[3rem] border border-white/10 bg-white/5 p-10">
        <a href="/" className="text-sm font-bold text-red-400">
          ← Back to home
        </a>

        <h1 className="mt-8 text-5xl font-black">TARGET IPTV Checkout</h1>

        <div className="mt-10 rounded-3xl border border-white/10 bg-black/40 p-6">
          <h2 className="text-2xl font-black">
            {isYearly ? "Yearly App Activation" : "Lifetime App Activation"}
          </h2>

          <div className="mt-6 text-5xl font-black text-red-500">
            {isYearly ? "€5" : "€15"}
          </div>

          <p className="mt-5 text-zinc-400">
            App license only. IPTV content is not included.
          </p>

          <a
            href={`/api/checkout?plan=${selectedPlan}`}
            className="mt-8 block w-full rounded-2xl bg-red-600 py-4 text-center text-lg font-black hover:bg-red-700"
          >
            Continue to Stripe
          </a>
        </div>
      </div>
    </main>
  );
}
