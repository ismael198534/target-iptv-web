"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import type { ActivationPlan } from "./page";

type CheckoutResponse = { url?: string; error?: string };

export default function CheckoutForm({
  plan,
  label,
  price,
  initialDeviceKey,
  initialClaimToken,
  appDownloadUrl,
}: {
  plan: ActivationPlan;
  label: string;
  price: number;
  initialDeviceKey: string;
  initialClaimToken: string;
  appDownloadUrl: string;
}) {
  const linkedFromApp =
    /^[A-Z0-9]{6,64}$/.test(initialDeviceKey) &&
    /^[A-Za-z0-9_-]{43,128}$/.test(initialClaimToken);
  const deviceKey = initialDeviceKey;
  const claimToken = initialClaimToken;
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedKey = deviceKey
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    const normalizedClaim = claimToken.trim();
    if (normalizedKey.length < 6) {
      setError("Enter the complete Device Key shown in the app.");
      return;
    }
    if (!/^[A-Za-z0-9_-]{43,128}$/.test(normalizedClaim)) {
      setError("Open checkout from the app or enter its secure connection code.");
      return;
    }
    if (!legalAccepted) {
      setError("Please confirm the app-license and lawful-use terms.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          deviceKey: normalizedKey,
          claimToken: normalizedClaim,
          legalAccepted,
        }),
      });
      const data = (await response.json()) as CheckoutResponse;
      if (!response.ok || !data.url) {
        setError(data.error ?? "Checkout could not be started. Please try again.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("The payment service is temporarily unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!linkedFromApp) {
    return (
      <div className="checkout-form checkout-required">
        <div className="notice-box">
          <span aria-hidden="true">!</span>
          <p>
            <strong>Open checkout from Target IPTV Player</strong>
            The app adds a private installation link so your paid license can be
            delivered automatically. Open App License, choose this plan, then
            scan the QR code or continue in the browser.
          </p>
        </div>
        <a className="button button--primary" href={appDownloadUrl}>
          Open or download Target IPTV Player
        </a>
      </div>
    );
  }

  return (
    <form className="checkout-form" onSubmit={handleCheckout}>
      <div className="linked-activation" role="status">
        <span aria-hidden="true">✓</span>
        <p>
          <strong>Securely linked to Target IPTV Player</strong>
          <small>The app will detect the paid license automatically.</small>
        </p>
      </div>
      <div className="form-field">
        <label htmlFor="device-key">Target IPTV Device Key</label>
        <input id="device-key" name="deviceKey" value={deviceKey} placeholder="Example: A1B2C3" autoComplete="off" minLength={6} maxLength={64} readOnly required />
        <small>Open the app and copy the key from Account → App License. Do not enter your IPTV password.</small>
      </div>
      <label className="legal-check">
        <input type="checkbox" checked={legalAccepted} onChange={(event) => setLegalAccepted(event.target.checked)} required />
        <span>I understand that €{price} buys {label.toLowerCase()} only, contains no IPTV content, and I will use only sources I am authorized to access. I accept the <Link href="/terms">Terms</Link> and <Link href="/privacy-policy">Privacy Policy</Link>.</span>
      </label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button className="button button--primary" type="submit" disabled={loading}>
        {loading ? "Opening secure checkout…" : `Continue to Stripe · €${price}`}
      </button>
    </form>
  );
}
