import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const { plan } = await req.json();
    const isYearly = plan === "yearly";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: isYearly
                ? "TARGET IPTV Yearly Activation"
                : "TARGET IPTV Lifetime Activation",
            },
            unit_amount: isYearly ? 500 : 1500,
          },
          quantity: 1,
        },
      ],
      metadata: {
        plan: isYearly ? "yearly" : "lifetime",
        product: "target_iptv_activation",
      },
      success_url: "http://localhost:3000/success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: `http://localhost:3000/checkout?plan=${plan}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Stripe checkout failed" },
      { status: 500 }
    );
  }
}
