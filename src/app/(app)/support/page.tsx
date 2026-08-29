import Link from "next/link";
import { loadCustomerMetrics } from "@/lib/customer-metrics";

function fmtDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleString() : "—";
}

export default async function SupportInboxPage() {
  const customers = await loadCustomerMetrics();
  const withMessages = customers
    .filter((c) => c.supportMessageCount > 0)
    .sort((a, b) => {
      if (a.supportUnread !== b.supportUnread) return a.supportUnread ? -1 : 1;
      return (b.supportLastMessageAt ?? "").localeCompare(a.supportLastMessageAt ?? "");
    });
  const withoutMessages = customers.filter((c) => c.supportMessageCount === 0);

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-bold text-brand-navy">Support</h1>
      <p className="mt-1 text-sm text-brand-muted">
        Reply to any customer&apos;s thread directly — no need to join their org.
      </p>

      <div className="mt-6 divide-y divide-brand-line rounded-xl border border-brand-line bg-white">
        {withMessages.map((c) => (
          <Link
            key={c.id}
            href={`/support/${c.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-brand-mist"
          >
            <div>
              <p className="text-sm font-medium text-brand-navy">
                {c.name}
                {c.supportUnread && (
                  <span className="ml-2 inline-block h-2 w-2 rounded-full bg-brand-green align-middle" />
                )}
              </p>
              <p className="text-xs text-brand-muted">
                {c.supportMessageCount} message{c.supportMessageCount === 1 ? "" : "s"} · last{" "}
                {fmtDate(c.supportLastMessageAt)}
              </p>
            </div>
            <span className="text-sm text-brand-navy">Open →</span>
          </Link>
        ))}
        {withMessages.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-brand-muted">
            No support activity yet.
          </p>
        )}
      </div>

      {withoutMessages.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
            No messages yet
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {withoutMessages.map((c) => (
              <Link
                key={c.id}
                href={`/support/${c.id}`}
                className="rounded-full border border-brand-line bg-white px-3 py-1 text-xs text-brand-muted hover:bg-brand-mist"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
