import { NextResponse } from "next/server";
import Stripe from "stripe";

import {
  isValidClaimToken,
  isValidDeviceKey,
  normalizeClaimToken,
  normalizeDeviceKey,
  planCatalog,
  readActivationPlan,
  targetProductId,
} from "@/lib/licensing/catalog";
import { signingConfigurationReady } from "@/lib/licensing/signing";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > 4096) {
    return NextResponse.json({ error: "Checkout request is too large." }, { status: 413 });
  }

  let payload: unknown;
  try {
    const rawBody = await request.text();
    if (rawBody.length > 4096) {
      return NextResponse.json({ error: "Checkout request is too large." }, { status: 413 });
    }
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  const body = payload as Record<string, unknown>;
  const plan = readActivationPlan(body.plan);
  const deviceKey = normalizeDeviceKey(body.deviceKey);
  const claimToken = normalizeClaimToken(body.claimToken);
  if (!plan) {
    return NextResponse.json({ error: "Choose a valid activation plan." }, { status: 400 });
  }
  if (!isValidDeviceKey(deviceKey)) {
    return NextResponse.json({ error: "Enter the complete Device Key shown in the app." }, { status: 400 });
  }
  if (!isValidClaimToken(claimToken)) {
    return NextResponse.json(
      { error: "Open checkout from the app or enter its secure connection code." },
      { status: 400 },
    );
  }
  if (body.legalAccepted !== true) {
    return NextResponse.json({ error: "The app-license terms must be accepted." }, { status: 400 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    return NextResponse.json({ error: "Checkout is not configured yet." }, { status: 503 });
  }
  if (!signingConfigurationReady()) {
    return NextResponse.json(
      { error: "Automatic activation is not configured yet." },
      { status: 503 },
    );
  }

  let siteOrigin: string;
  try {
    siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL?.trim() || request.url).origin;
  } catch {
    return NextResponse.json({ error: "The website address is not configured correctly." }, { status: 503 });
  }

  const selected = planCatalog[plan];
  const metadata = {
    target_product: targetProductId,
    plan,
    device_key: deviceKey,
    claim_token: claimToken,
  };

  try {
    const stripe = new Stripe(secretKey);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_creation: "always",
      client_reference_id: `${deviceKey}:${claimToken.slice(0, 12)}`,
      billing_address_collection: "auto",
      success_url: `${siteOrigin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:
        `${siteOrigin}/checkout?plan=${plan}` +
        `&device=${encodeURIComponent(deviceKey)}` +
        `&claim=${encodeURIComponent(claimToken)}`,
      metadata,
      payment_intent_data: { metadata },
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: { name: selected.name, description: selected.description },
            unit_amount: selected.amount,
          },
          quantity: 1,
        },
      ],
    });

    if (!session.url) {
      return NextResponse.json({ error: "Stripe did not return a checkout address." }, { status: 502 });
    }
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout session creation failed", error instanceof Error ? error.message : "Unknown Stripe error");
    return NextResponse.json({ error: "Secure checkout could not be started. Please try again." }, { status: 502 });
  }
}
