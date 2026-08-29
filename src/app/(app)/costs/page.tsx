import { loadCostMetrics } from "@/lib/cost-metrics";

function fmtUsd(n: number): string {
  return `$${n.toFixed(4)}`;
}

function dayLabel(key: string): string {
  const [, m, d] = key.split("-").map(Number);
  return new Date(2000, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default async function CostsPage() {
  const metrics = await loadCostMetrics(30);
  const max = Math.max(1, ...metrics.dailySeries.map((d) => d.costUsd));

  return (
    <div className="max-w-4xl">
      <h1 className="text-xl font-bold text-brand-navy">OpenRouter cost</h1>
      <p className="mt-1 text-sm text-brand-muted">
        Last 30 days, bucketed by Eastern calendar day. ${metrics.totalUsd.toFixed(2)} total across{" "}
        {metrics.callCount} calls.
      </p>

      <div className="mt-6 rounded-xl border border-brand-line bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-muted">Daily spend</p>
        {metrics.dailySeries.length === 0 ? (
          <p className="mt-3 text-sm text-brand-muted">No calls logged yet.</p>
        ) : (
          <div className="mt-4 flex items-end gap-1" style={{ height: 120 }}>
            {metrics.dailySeries.map((d) => (
              <div key={d.day} className="group relative flex-1">
                <div
                  className="rounded-t bg-brand-navy/80 group-hover:bg-brand-navy"
                  style={{ height: `${Math.max(2, (d.costUsd / max) * 100)}%` }}
                />
                <div className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-brand-ink px-2 py-1 text-[11px] text-white group-hover:block">
                  {dayLabel(d.day)}: {fmtUsd(d.costUsd)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-brand-line bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-muted">By customer</p>
          <div className="mt-3 space-y-2">
            {metrics.orgBreakdown.map((o) => (
              <div key={o.id} className="flex items-center justify-between text-sm">
                <span className="text-brand-navy">{o.name}</span>
                <span className="text-brand-muted">{fmtUsd(o.costUsd)}</span>
              </div>
            ))}
            {metrics.orgBreakdown.length === 0 && (
              <p className="text-sm text-brand-muted">Nothing yet.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-brand-line bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-muted">By model / purpose</p>
          <div className="mt-3 space-y-2">
            {metrics.modelBreakdown.map((m) => (
              <div key={`${m.model}-${m.purpose}`} className="flex items-center justify-between text-sm">
                <span className="text-brand-navy">
                  {m.model} <span className="text-brand-muted">· {m.purpose}</span>
                </span>
                <span className="text-brand-muted">
                  {fmtUsd(m.costUsd)} ({m.calls})
                </span>
              </div>
            ))}
            {metrics.modelBreakdown.length === 0 && (
              <p className="text-sm text-brand-muted">Nothing yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
