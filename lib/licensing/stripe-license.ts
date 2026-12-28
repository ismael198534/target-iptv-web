import "server-only";

import Stripe from "stripe";

import {
  isValidClaimToken,
  isValidDeviceKey,
  normalizeClaimToken,
  normalizeDeviceKey,
  planCatalog,
  readActivationPlan,
  targetProductId,
  type ActivationPlan,
} from "./catalog";
import { issueOnlineLicense } from "./signing";

const annualMilliseconds = 365 * 24 * 60 * 60 * 1000;
const lifetimeExpiration = new Date("2099-12-31T23:59:59.000Z");

export type LicenseClaimStatus =
  | "active"
  | "pending"
  | "expired"
  | "revoked"
  | "not_found";

export type LicenseClaimResult = {
  status: LicenseClaimStatus;
  plan?: ActivationPlan;
  activatedAt?: string;
  expiresAt?: string;
  licenseCode?: string;
  licenseId?: string;
};

type PaidIntent = {
  intent: Stripe.PaymentIntent;
  plan: ActivationPlan;
  paidAt: Date;
};

function stripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) {
    throw new Error("Stripe is not configured.");
  }
  return new Stripe(secretKey);
}

function metadataMatches(
  intent: Stripe.PaymentIntent,
  deviceKey: string,
  claimToken: string,
): boolean {
  return (
    intent.metadata.target_product === targetProductId &&
    normalizeDeviceKey(intent.metadata.device_key) === deviceKey &&
    intent.metadata.claim_token === claimToken &&
    readActivationPlan(intent.metadata.plan) !== null
  );
}

async function expandedCharge(
  stripe: Stripe,
  intent: Stripe.PaymentIntent,
): Promise<Stripe.Charge | null> {
  if (!intent.latest_charge) {
    return null;
  }
  if (typeof intent.latest_charge !== "string") {
    return intent.latest_charge;
  }
  return stripe.charges.retrieve(intent.latest_charge);
}

async function classifyIntent(
  stripe: Stripe,
  intent: Stripe.PaymentIntent,
  deviceKey: string,
  claimToken: string,
): Promise<{ paid?: PaidIntent; revoked: boolean; pending: boolean }> {
  if (!metadataMatches(intent, deviceKey, claimToken)) {
    return { revoked: false, pending: false };
  }

  const plan = readActivationPlan(intent.metadata.plan);
  if (!plan) {
    return { revoked: false, pending: false };
  }
  if (intent.status !== "succeeded") {
    return { revoked: false, pending: true };
  }

  const selected = planCatalog[plan];
  if (
    intent.currency !== "eur" ||
    intent.amount !== selected.amount ||
    intent.amount_received !== selected.amount
  ) {
    return { revoked: true, pending: false };
  }

  const charge = await expandedCharge(stripe, intent);
  if (!charge) {
    return { revoked: false, pending: true };
  }
  if (
    !charge.paid ||
    !charge.captured ||
    charge.currency !== "eur" ||
    charge.amount !== selected.amount ||
    charge.amount_captured !== selected.amount ||
    charge.disputed ||
    charge.amount_refunded > 0
  ) {
    return { revoked: true, pending: false };
  }

  return {
    paid: {
      intent,
      plan,
      paidAt: new Date(charge.created * 1000),
    },
    revoked: false,
    pending: false,
  };
}

function searchQuery(deviceKey: string, claimToken: string): string {
  return [
    `metadata["target_product"]:"${targetProductId}"`,
    `metadata["device_key"]:"${deviceKey}"`,
    `metadata["claim_token"]:"${claimToken}"`,
  ].join(" AND ");
}

async function searchMatchingIntents(
  stripe: Stripe,
  deviceKey: string,
  claimToken: string,
): Promise<Stripe.PaymentIntent[]> {
  const intents: Stripe.PaymentIntent[] = [];
  let page: string | undefined;

  for (let requestNumber = 0; requestNumber < 5; requestNumber += 1) {
    const result = await stripe.paymentIntents.search({
      query: searchQuery(deviceKey, claimToken),
      limit: 100,
      page,
      expand: ["data.latest_charge"],
    });
    intents.push(...result.data);
    if (!result.next_page) {
      break;
    }
    page = result.next_page;
  }

  return intents;
}

async function recentMatchingIntents(
  stripe: Stripe,
  deviceKey: string,
  claimToken: string,
): Promise<Stripe.PaymentIntent[]> {
  const sessions = await stripe.checkout.sessions.list({
    created: { gte: Math.floor(Date.now() / 1000) - 24 * 60 * 60 },
    limit: 50,
    status: "complete",
    expand: ["data.payment_intent.latest_charge"],
  });

  const intents: Stripe.PaymentIntent[] = [];
  for (const session of sessions.data) {
    if (
      normalizeDeviceKey(session.metadata?.device_key) !== deviceKey ||
      session.metadata?.claim_token !== claimToken
    ) {
      continue;
    }
    const intent = session.payment_intent;
    if (intent && typeof intent !== "string") {
      intents.push(intent);
    }
  }
  return intents;
}

function deduplicateIntents(
  intents: Iterable<Stripe.PaymentIntent>,
): Stripe.PaymentIntent[] {
  const byId = new Map<string, Stripe.PaymentIntent>();
  for (const intent of intents) {
    byId.set(intent.id, intent);
  }
  return [...byId.values()];
}

async function resolveClaim(
  stripe: Stripe,
  deviceKey: string,
  claimToken: string,
  seedIntents: Stripe.PaymentIntent[] = [],
): Promise<LicenseClaimResult> {
  let searched: Stripe.PaymentIntent[] = [];
  try {
    searched = await searchMatchingIntents(stripe, deviceKey, claimToken);
  } catch (error) {
    console.warn(
      "Stripe PaymentIntent search was unavailable",
      error instanceof Error ? error.message : "Unknown Stripe error",
    );
  }

  let recent: Stripe.PaymentIntent[] = [];
  if (seedIntents.length === 0 && searched.length === 0) {
    recent = await recentMatchingIntents(stripe, deviceKey, claimToken);
  }

  const intents = deduplicateIntents([...seedIntents, ...searched, ...recent]);
  if (intents.length === 0) {
    return { status: "not_found" };
  }

  const paid: PaidIntent[] = [];
  let revoked = false;
  let pending = false;
  for (const intent of intents) {
    const classification = await classifyIntent(
      stripe,
      intent,
      deviceKey,
      claimToken,
    );
    if (classification.paid) {
      paid.push(classification.paid);
    }
    revoked ||= classification.revoked;
    pending ||= classification.pending;
  }

  paid.sort((left, right) => left.paidAt.getTime() - right.paidAt.getTime());
  if (paid.length === 0) {
    if (revoked) {
      return { status: "revoked" };
    }
    return { status: pending ? "pending" : "not_found" };
  }

  const lifetime = paid.find((payment) => payment.plan === "lifetime");
  let plan: ActivationPlan;
  let activatedAt: Date;
  let expiresAt: Date;
  let licenseId: string;

  if (lifetime) {
    plan = "lifetime";
    activatedAt = lifetime.paidAt;
    expiresAt = lifetimeExpiration;
    licenseId = lifetime.intent.id;
  } else {
    const annualPayments = paid.filter((payment) => payment.plan === "yearly");
    const first = annualPayments[0];
    if (!first) {
      return { status: pending ? "pending" : "not_found" };
    }
    plan = "yearly";
    activatedAt = first.paidAt;
    expiresAt = new Date(first.paidAt.getTime() + annualMilliseconds);
    licenseId = first.intent.id;
    for (const payment of annualPayments.slice(1)) {
      const renewalBase = Math.max(expiresAt.getTime(), payment.paidAt.getTime());
      expiresAt = new Date(renewalBase + annualMilliseconds);
      licenseId = payment.intent.id;
    }
  }

  if (plan === "yearly" && expiresAt.getTime() <= Date.now()) {
    return {
      status: "expired",
      plan,
      activatedAt: activatedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      licenseId,
    };
  }

  return {
    status: "active",
    plan,
    activatedAt: activatedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    licenseId,
    licenseCode: issueOnlineLicense({
      deviceKey,
      plan,
      activatedAt,
      expiresAt,
      licenseId,
    }),
  };
}

export async function claimOnlineLicense(input: {
  deviceKey: string;
  claimToken: string;
}): Promise<LicenseClaimResult> {
  const deviceKey = normalizeDeviceKey(input.deviceKey);
  const claimToken = normalizeClaimToken(input.claimToken);
  if (!isValidDeviceKey(deviceKey) || !isValidClaimToken(claimToken)) {
    throw new Error("Invalid activation claim.");
  }
  return resolveClaim(stripeClient(), deviceKey, claimToken);
}

function sessionPaymentIntent(
  session: Stripe.Checkout.Session,
): Stripe.PaymentIntent | null {
  const intent = session.payment_intent;
  return intent && typeof intent !== "string" ? intent : null;
}

export async function fulfillCheckoutSession(
  sessionId: string,
): Promise<LicenseClaimResult> {
  if (!/^cs_(?:test_|live_)?[A-Za-z0-9]+$/.test(sessionId)) {
    return { status: "not_found" };
  }

  const stripe = stripeClient();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent.latest_charge"],
  });
  const deviceKey = normalizeDeviceKey(session.metadata?.device_key);
  const claimToken = normalizeClaimToken(session.metadata?.claim_token);
  const plan = readActivationPlan(session.metadata?.plan);
  if (
    session.metadata?.target_product !== targetProductId ||
    !isValidDeviceKey(deviceKey) ||
    !isValidClaimToken(claimToken) ||
    !plan
  ) {
    return { status: "not_found" };
  }

  const selected = planCatalog[plan];
  if (
    session.currency !== "eur" ||
    session.amount_total !== selected.amount ||
    session.payment_status === "unpaid"
  ) {
    return { status: "pending" };
  }

  let intent = sessionPaymentIntent(session);
  if (!intent && typeof session.payment_intent === "string") {
    intent = await stripe.paymentIntents.retrieve(session.payment_intent, {
      expand: ["latest_charge"],
    });
  }
  if (!intent) {
    return { status: "pending" };
  }

  const result = await resolveClaim(stripe, deviceKey, claimToken, [intent]);
  if (result.status === "active") {
    await stripe.paymentIntents.update(intent.id, {
      metadata: {
        license_fulfilled: "true",
        license_plan: result.plan ?? "",
        license_expires_at: result.expiresAt ?? "",
        license_id: result.licenseId ?? intent.id,
      },
    });
  }
  return result;
}
