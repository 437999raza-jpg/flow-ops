# Ufirst Ops

Internal-only companion app to [Flow by UFIRST](https://flow.ufirst.co) — not
customer-facing. Connects to the **same Supabase project** as the main app,
almost entirely through the service-role key, so it can see across every
customer org at once (the main app's row-level security deliberately
prevents that for a normal signed-in session).

## What's here

- **Overview** (`/`) — customers, this month's estimated revenue, OpenRouter
  cost, gross margin, unread support count.
- **Customers** (`/customers`) — per-org plan, members, docs this month,
  revenue, LLM cost, margin, last activity.
- **Support** (`/support`, `/support/[orgId]`) — reply to any customer's
  support thread directly via the service-role client, without joining
  their org as a member.
- **Costs** (`/costs`) — OpenRouter spend, last 30 days, bucketed by Eastern
  calendar day; broken down by customer and by model/purpose.
- **Flags** (`/flags`) — feature flags with a global default and optional
  per-org overrides. Any change bumps `platform_config.config_version` (a DB
  trigger, see the main app's migration 0077), which the main app polls to
  show customers an "update available" refresh banner.

## Auth

Magic-link sign-in only — no password/OAuth/signup. Everyone who needs
access already has a Flow account (same Supabase Auth users as the main
app). After sign-in, every page requires the email to be on
`PLATFORM_ADMIN_EMAILS` (same mechanism as the main app's
`isPlatformAdmin`, kept in sync manually — two separate env var sets).

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the same Supabase project's keys
npm run dev                  # http://localhost:3211
```

## Schema

This app owns no migrations of its own — the tables it reads/writes
(`llm_usage_events`, `feature_flags`, `feature_flag_overrides`,
`platform_config`, `support_thread_state`, plus the main app's existing
`organizations`, `organization_members`, `usage_events`, `support_messages`,
`invoices`) live in the main `approval-flow` repo's
`supabase/migrations/0077_ops_dashboard.sql`. `src/lib/supabase/types.ts`
here is a hand-maintained subset kept in sync manually — there's no shared
package between the two repos.

## Deployment

Not yet deployed. Intended to be its own Vercel project on its own
subdomain (e.g. `ops.flow.ufirst.co`), pointed at a dedicated GitHub repo —
deliberately separate from the customer-facing app's deploy pipeline.
