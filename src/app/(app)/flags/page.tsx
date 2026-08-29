import { createAdminClient } from "@/lib/supabase/admin";
import { createFlag, setGlobalEnabled, addOverride, removeOverride } from "@/lib/flag-actions";

export default async function FlagsPage() {
  const admin = createAdminClient();

  const [{ data: flags }, { data: overrides }, { data: orgs }] = await Promise.all([
    admin.from("feature_flags").select("key, description, global_enabled").order("key"),
    admin.from("feature_flag_overrides").select("id, flag_key, organization_id, enabled"),
    admin.from("organizations").select("id, name").order("name"),
  ]);
  const orgName = new Map((orgs ?? []).map((o) => [o.id, o.name]));

  return (
    <div className="max-w-3xl">
      <h1 className="text-xl font-bold text-brand-navy">Feature flags</h1>
      <p className="mt-1 text-sm text-brand-muted">
        A global default per flag, with optional per-customer overrides. Any change here prompts
        every open customer tab to refresh within a minute.
      </p>

      <div className="mt-6 space-y-4">
        {(flags ?? []).map((flag) => {
          const flagOverrides = (overrides ?? []).filter((o) => o.flag_key === flag.key);
          const overriddenOrgIds = new Set(flagOverrides.map((o) => o.organization_id));
          const availableOrgs = (orgs ?? []).filter((o) => !overriddenOrgIds.has(o.id));

          return (
            <div key={flag.key} className="rounded-xl border border-brand-line bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-sm font-semibold text-brand-navy">{flag.key}</p>
                  {flag.description && (
                    <p className="mt-0.5 text-sm text-brand-muted">{flag.description}</p>
                  )}
                </div>
                <form action={setGlobalEnabled}>
                  <input type="hidden" name="key" value={flag.key} />
                  <input type="hidden" name="enabled" value={(!flag.global_enabled).toString()} />
                  <button
                    type="submit"
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      flag.global_enabled
                        ? "bg-brand-green/15 text-brand-green-dark"
                        : "bg-brand-mist text-brand-muted"
                    }`}
                  >
                    {flag.global_enabled ? "On globally" : "Off globally"}
                  </button>
                </form>
              </div>

              {flagOverrides.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-brand-line pt-3">
                  {flagOverrides.map((o) => (
                    <div key={o.id} className="flex items-center justify-between text-sm">
                      <span className="text-brand-navy">
                        {orgName.get(o.organization_id) ?? "Unknown"}
                        <span
                          className={`ml-2 rounded-full px-2 py-0.5 text-[11px] ${
                            o.enabled
                              ? "bg-brand-green/15 text-brand-green-dark"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {o.enabled ? "on" : "off"}
                        </span>
                      </span>
                      <form action={removeOverride}>
                        <input type="hidden" name="id" value={o.id} />
                        <button type="submit" className="text-xs text-brand-muted hover:underline">
                          Remove
                        </button>
                      </form>
                    </div>
                  ))}
                </div>
              )}

              {availableOrgs.length > 0 && (
                <form
                  action={addOverride}
                  className="mt-3 flex items-center gap-2 border-t border-brand-line pt-3"
                >
                  <input type="hidden" name="flag_key" value={flag.key} />
                  <select
                    name="organization_id"
                    required
                    className="rounded-md border border-brand-line px-2 py-1 text-sm"
                  >
                    {availableOrgs.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                  <select name="enabled" className="rounded-md border border-brand-line px-2 py-1 text-sm">
                    <option value="true">Force on</option>
                    <option value="false">Force off</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-md border border-brand-line px-3 py-1 text-sm text-brand-navy hover:bg-brand-mist"
                  >
                    Add override
                  </button>
                </form>
              )}
            </div>
          );
        })}

        {(flags ?? []).length === 0 && (
          <p className="text-sm text-brand-muted">No flags yet — create one below.</p>
        )}
      </div>

      <form
        action={createFlag}
        className="mt-8 flex items-end gap-2 rounded-xl border border-dashed border-brand-line bg-white p-4"
      >
        <div className="flex-1">
          <label className="text-xs font-medium text-brand-muted">Key</label>
          <input
            type="text"
            name="key"
            required
            placeholder="e.g. purchase_orders"
            className="mt-1 w-full rounded-md border border-brand-line px-2 py-1.5 text-sm font-mono"
          />
        </div>
        <div className="flex-[2]">
          <label className="text-xs font-medium text-brand-muted">Description</label>
          <input
            type="text"
            name="description"
            placeholder="What this gates"
            className="mt-1 w-full rounded-md border border-brand-line px-2 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-brand-navy px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-ink"
        >
          Create flag
        </button>
      </form>
    </div>
  );
}
