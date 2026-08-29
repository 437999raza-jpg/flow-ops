import Link from "next/link";
import { loadCustomerMetrics } from "@/lib/customer-metrics";

function fmtUsd(n: number): string {
  return `$${n.toFixed(2)}`;
}

function fmtDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString() : "—";
}

export default async function CustomersPage() {
  const customers = await loadCustomerMetrics();

  return (
    <div>
      <h1 className="text-xl font-bold text-brand-navy">Customers</h1>
      <p className="mt-1 text-sm text-brand-muted">
        Revenue and margin for this calendar month, so far.
      </p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-brand-line bg-white">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-brand-line text-xs uppercase tracking-wide text-brand-muted">
              <th className="px-4 py-3">Org</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Members</th>
              <th className="px-4 py-3">Docs (mo.)</th>
              <th className="px-4 py-3">Revenue</th>
              <th className="px-4 py-3">LLM cost</th>
              <th className="px-4 py-3">Margin</th>
              <th className="px-4 py-3">Last activity</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id} className="border-b border-brand-line last:border-0">
                <td className="px-4 py-3 font-medium text-brand-navy">{c.name}</td>
                <td className="px-4 py-3 text-brand-muted">{c.planName ?? "—"}</td>
                <td className="px-4 py-3 text-brand-muted">{c.memberCount}</td>
                <td className="px-4 py-3 text-brand-muted">{c.docsThisMonth}</td>
                <td className="px-4 py-3 text-brand-muted">
                  {c.revenueThisMonth != null ? fmtUsd(c.revenueThisMonth) : "—"}
                </td>
                <td className="px-4 py-3 text-brand-muted">{fmtUsd(c.llmCostThisMonth)}</td>
                <td className="px-4 py-3 text-brand-muted">
                  {c.marginThisMonth != null ? fmtUsd(c.marginThisMonth) : "—"}
                </td>
                <td className="px-4 py-3 text-brand-muted">{fmtDate(c.lastActivityAt)}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/support/${c.id}`} className="text-brand-navy hover:underline">
                    Support{c.supportUnread ? " •" : ""}
                  </Link>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-center text-brand-muted">
                  No organizations yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
