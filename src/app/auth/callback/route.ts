import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// PKCE callback for the magic-link sign-in. No ensureOrgForNewUser-style
// step here — unlike the main app, this one never creates anything for a
// brand-new user; requirePlatformAdmin() rejects anyone not already on
// PLATFORM_ADMIN_EMAILS right after this exchanges the code for a session.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
