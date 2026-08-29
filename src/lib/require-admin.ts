import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isPlatformAdmin } from "@/lib/platform-admin";
import type { User } from "@supabase/supabase-js";

// Every page under the (app) group calls this first. Not signed in ->
// /login. Signed in but not on PLATFORM_ADMIN_EMAILS -> /not-authorized,
// never a silent redirect back to login (that would look like a broken
// login rather than "you don't belong here").
export async function requirePlatformAdmin(): Promise<User> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!isPlatformAdmin(user.email)) redirect("/not-authorized");
  return user;
}
