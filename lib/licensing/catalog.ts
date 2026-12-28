export type ActivationPlan = "yearly" | "lifetime";

export const targetProductId = "target_iptv_player_v2";

export const planCatalog = {
  yearly: {
    name: "Target IPTV Player — Yearly App Activation",
    description: "Fixed 365-day player license. IPTV content is not included.",
    amount: 500,
  },
  lifetime: {
    name: "Target IPTV Player — Lifetime App Activation",
    description:
      "Lifetime player license for the registered device. IPTV content is not included.",
    amount: 1500,
  },
} satisfies Record<
  ActivationPlan,
  { name: string; description: string; amount: number }
>;

export function readActivationPlan(value: unknown): ActivationPlan | null {
  if (value === "yearly" || value === "annual") {
    return "yearly";
  }
  return value === "lifetime" ? "lifetime" : null;
}

export function normalizeDeviceKey(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isValidDeviceKey(value: string): boolean {
  return value.length >= 6 && value.length <= 64 && /^[A-Z0-9]+$/.test(value);
}

export function normalizeClaimToken(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isValidClaimToken(value: string): boolean {
  return (
    value.length >= 43 &&
    value.length <= 128 &&
    /^[A-Za-z0-9_-]+$/.test(value)
  );
}

export function licensePlanName(plan: ActivationPlan): "annual" | "lifetime" {
  return plan === "yearly" ? "annual" : "lifetime";
}
