import { createAdminClient } from "@/lib/supabase/admin";
import { PLANS, isPlanId, monthlyCharge } from "@/lib/plans";

// Cross-customer rollup shared by the Overview and Customers pages — one
// admin-client pass over every relevant table, aggregated in memory. Fine
// at Flow's current scale (a handful of customer orgs); would need real
// pagination/SQL aggregation long before this becomes a problem.
// Authored by Araza.

export interface CustomerMetrics {
  id: string;
  name: string;
  planName: string | null;
  memberCount: number;
  docsThisMonth: number;
  revenueThisMonth: number | null;
  llmCostThisMonth: number;
  marginThisMonth: number | null;
  lastActivityAt: string | null;
  supportMessageCount: number;
  supportLastMessageAt: string | null;
  supportUnread: boolean;
  createdAt: string;
}

function monthStartIso(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

export async function loadCustomerMetrics(): Promise<CustomerMetrics[]> {
  const admin = createAdminClient();
  const monthStart = monthStartIso();

  const [
    { data: orgs },
    { data: members },
    { data: usage },
    { data: llm },
    { data: invoices },
    { data: support },
    { data: threadState },
  ] = await Promise.all([
    admin
      .from("organizations")
      .select("id, name, plan, plan_selected_at, created_at")
      .order("created_at", { ascending: false }),
    admin.from("organization_members").select("organization_id, user_id"),
    admin
      .from("usage_events")
      .select("organization_id, created_at")
      .gte("created_at", monthStart),
    admin
      .from("llm_usage_events")
      .select("organization_id, cost_usd")
      .gte("created_at", monthStart),
    admin
      .from("invoices")
      .select("organization_id, created_at")
      .order("created_at", { ascending: false })
      .limit(2000),
    admin
      .from("support_messages")
      .select("organization_id, created_at")
      .order("created_at", { ascending: false }),
    admin.from("support_thread_state").select("organization_id, last_read_at"),
  ]);

  const memberCounts = new Map<string, number>();
  for (const m of members ?? []) {
    memberCounts.set(m.organization_id, (memberCounts.get(m.organization_id) ?? 0) + 1);
  }

  const docsThisMonth = new Map<string, number>();
  for (const u of usage ?? []) {
    docsThisMonth.set(u.organization_id, (docsThisMonth.get(u.organization_id) ?? 0) + 1);
  }

  const llmCost = new Map<string, number>();
  for (const l of llm ?? []) {
    llmCost.set(l.organization_id, (llmCost.get(l.organization_id) ?? 0) + (l.cost_usd ?? 0));
  }

  const lastActivity = new Map<string, string>();
  for (const i of invoices ?? []) {
    if (!lastActivity.has(i.organization_id)) lastActivity.set(i.organization_id, i.created_at);
  }

  const supportCount = new Map<string, number>();
  const supportLast = new Map<string, string>();
  for (const s of support ?? []) {
    supportCount.set(s.organization_id, (supportCount.get(s.organization_id) ?? 0) + 1);
    if (!supportLast.has(s.organization_id)) supportLast.set(s.organization_id, s.created_at);
  }

  const lastRead = new Map<string, string | null>();
  for (const t of threadState ?? []) lastRead.set(t.organization_id, t.last_read_at);

  return (orgs ?? []).map((org) => {
    const plan = isPlanId(org.plan) ? PLANS[org.plan] : null;
    const docs = docsThisMonth.get(org.id) ?? 0;
    const revenue = monthlyCharge(plan, docs);
    const cost = llmCost.get(org.id) ?? 0;
    const lastMsg = supportLast.get(org.id) ?? null;
    const readAt = lastRead.get(org.id) ?? null;
    const unread = Boolean(lastMsg && (!readAt || new Date(lastMsg) > new Date(readAt)));

    return {
      id: org.id,
      name: org.name,
      planName: plan?.name ?? null,
      memberCount: memberCounts.get(org.id) ?? 0,
      docsThisMonth: docs,
      revenueThisMonth: revenue,
      llmCostThisMonth: cost,
      marginThisMonth: revenue != null ? revenue - cost : null,
      lastActivityAt: lastActivity.get(org.id) ?? null,
      supportMessageCount: supportCount.get(org.id) ?? 0,
      supportLastMessageAt: lastMsg,
      supportUnread: unread,
      createdAt: org.created_at,
    };
  });
}
