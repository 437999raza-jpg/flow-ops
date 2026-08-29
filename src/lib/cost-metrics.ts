import { createAdminClient } from "@/lib/supabase/admin";

// OpenRouter spend over the trailing window, bucketed by EASTERN calendar
// day (not UTC) so "today"/daily totals line up with Ufirst's actual
// business day rather than resetting at 7-8pm local time.
// Authored by Araza.

const TZ = "America/Toronto";

function dayKey(iso: string): string {
  // en-CA formats as YYYY-MM-DD, which sorts correctly as a plain string.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export interface CostMetrics {
  totalUsd: number;
  callCount: number;
  dailySeries: { day: string; costUsd: number }[];
  orgBreakdown: { id: string; name: string; costUsd: number }[];
  modelBreakdown: { model: string; purpose: string; costUsd: number; calls: number }[];
}

export async function loadCostMetrics(days = 30): Promise<CostMetrics> {
  const admin = createAdminClient();
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: rows }, { data: orgs }] = await Promise.all([
    admin
      .from("llm_usage_events")
      .select("organization_id, purpose, model, cost_usd, created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: true }),
    admin.from("organizations").select("id, name"),
  ]);
  const orgName = new Map((orgs ?? []).map((o) => [o.id, o.name]));

  const byDay = new Map<string, number>();
  const byOrg = new Map<string, number>();
  const byModel = new Map<string, { costUsd: number; calls: number }>();
  let total = 0;

  for (const r of rows ?? []) {
    const cost = r.cost_usd ?? 0;
    total += cost;

    const day = dayKey(r.created_at);
    byDay.set(day, (byDay.get(day) ?? 0) + cost);

    byOrg.set(r.organization_id, (byOrg.get(r.organization_id) ?? 0) + cost);

    const modelKey = `${r.model} · ${r.purpose}`;
    const existing = byModel.get(modelKey) ?? { costUsd: 0, calls: 0 };
    byModel.set(modelKey, { costUsd: existing.costUsd + cost, calls: existing.calls + 1 });
  }

  return {
    totalUsd: total,
    callCount: (rows ?? []).length,
    dailySeries: [...byDay.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([day, costUsd]) => ({ day, costUsd })),
    orgBreakdown: [...byOrg.entries()]
      .map(([id, costUsd]) => ({ id, name: orgName.get(id) ?? "Unknown", costUsd }))
      .sort((a, b) => b.costUsd - a.costUsd),
    modelBreakdown: [...byModel.entries()]
      .map(([key, v]) => {
        const [model, purpose] = key.split(" · ");
        return { model, purpose, costUsd: v.costUsd, calls: v.calls };
      })
      .sort((a, b) => b.costUsd - a.costUsd),
  };
}
