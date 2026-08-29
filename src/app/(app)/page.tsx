import Link from "next/link";
import { loadCustomerMetrics } from "@/lib/customer-metrics";

function fmtUsd(n: number): string {
  return `$${n.toFixed(2)}`;
}

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-brand-line bg-white p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-muted">{label}</p>
      <p className="mt-2 text-2xl font-bold text-brand-navy">{value}</p>
      {sub && <p className="mt-1 text-xs text-brand-muted">{sub}</p>}
    </div>
  );
}

export default async function OverviewPage() {
  const customers = await loadCustomerMetrics();

  const revenue = customers.reduce((sum, c) => sum + (c.revenueThisMonth ?? 0), 0);
  const llmCost = customers.reduce((sum, c) => sum + c.llmCostThisMonth, 0);
  const margin = revenue - llmCost;
  const unreadCount = customers.filter((c) => c.supportUnread).length;
  const noPlanCount = customers.filter((c) => c.revenueThisMonth === null).length;

  return (
    <div className="max-w-5xl">
      <h1 className="text-xl font-bold text-brand-navy">Overview</h1>
      <p className="mt-1 text-sm text-brand-muted">This calendar month, across every customer org.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Kpi label="Customers" value={String(customers.length)} sub={noPlanCount ? `${noPlanCount} with no plan selected` : undefined} />
        <Kpi label="Revenue (est.)" value={fmtUsd(revenue)} />
        <Kpi label="OpenRouter cost" value={fmtUsd(llmCost)} />
        <Kpi label="Gross margin" value={fmtUsd(margin)} sub={revenue > 0 ? `${((margin / revenue) * 100).toFixed(0)}% of revenue` : undefined} />
      </div>

      <div className="mt-8 rounded-xl border border-brand-line bg-white p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-brand-navy">Support</p>
          <Link href="/support" className="text-sm text-brand-navy hover:underline">
            Open inbox →
          </Link>
        </div>
        <p className="mt-2 text-sm text-brand-muted">
          {unreadCount === 0
            ? "Nothing unread."
            : `${unreadCount} customer${unreadCount === 1 ? "" : "s"} with unread messages.`}
        </p>
      </div>
    </div>
  );
}
