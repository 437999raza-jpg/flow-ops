import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Acts as the signed-in Ufirst staff member — only used for auth
// (getUser/signOut) and reading nothing else, since RLS keeps this
// session scoped to their own profile row and no organization. Every
// cross-customer read/write in this app goes through the admin client
// instead (see admin.ts) — that's the whole point of this app.
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component with no response to write to.
          }
        },
      },
    }
  );
}
