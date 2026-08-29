import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

// Service-role client: bypasses RLS entirely. This is the ONLY client used
// to read/write customer data in this app (support_messages, invoices,
// usage_events, llm_usage_events, feature flags, ...) — every page here
// deliberately looks across every organization at once, which is exactly
// what RLS is designed to prevent for a normal signed-in session. Never
// import this from a client component or expose the key to the browser.
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
