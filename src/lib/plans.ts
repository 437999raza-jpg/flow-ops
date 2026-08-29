// Duplicated from approval-flow/src/lib/plans.ts — kept in sync manually.
// Needed here so revenue-per-customer math matches exactly what the
// Billing page charges, rather than drifting out of sync over time.

export type PlanId = "starter" | "growth" | "scale";

export interface Plan {
  id: PlanId;
  name: string;
  priceUsd: number;
  includedDocs: number;
  overageRatePerDoc: number;
}

export const PLANS: Record<PlanId, Plan> = {
  starter: { id: "starter", name: "Starter", priceUsd: 49, includedDocs: 50, overageRatePerDoc: 0.45 },
  growth: { id: "growth", name: "Growth", priceUsd: 99, includedDocs: 150, overageRatePerDoc: 0.35 },
  scale: { id: "scale", name: "Scale", priceUsd: 199, includedDocs: 400, overageRatePerDoc: 0.25 },
};

export function isPlanId(value: string | null | undefined): value is PlanId {
  return value === "starter" || value === "growth" || value === "scale";
}

// Same formula as billing/page.tsx's monthCost(): plan base fee + overage
// beyond the included document count. Null when the org hasn't picked a
// plan yet — no revenue to attribute.
export function monthlyCharge(plan: Plan | null, docCount: number): number | null {
  if (!plan) return null;
  return plan.priceUsd + Math.max(0, docCount - plan.includedDocs) * plan.overageRatePerDoc;
}
