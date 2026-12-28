import { NextResponse } from "next/server";
import Stripe from "stripe";

import { fulfillCheckoutSession } from "@/lib/licensing/stripe-license";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secretKey || !webhookSecret) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    const stripe = new Stripe(secretKey);
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Webhook verification failed." }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    try {
      const result = await fulfillCheckoutSession(session.id);
      const deviceKey = session.metadata?.device_key ?? "";
      console.info("Target IPTV automatic activation processed", {
        sessionId: session.id,
        status: result.status,
        plan: result.plan ?? session.metadata?.plan,
        deviceKeySuffix: deviceKey.slice(-4),
      });
    } catch (error) {
      console.error(
        "Target IPTV activation fulfilment failed",
        error instanceof Error ? error.message : "Unknown activation error",
      );
      return NextResponse.json(
        { error: "Activation fulfilment failed." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ received: true });
}
