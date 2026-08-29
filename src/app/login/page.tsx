"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Magic-link only — no password/OAuth/signup. Everyone who needs access
// here already has a Flow account (same Supabase Auth users as the main
// app); the gate is PLATFORM_ADMIN_EMAILS, checked after sign-in, not at
// this form.
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setPending(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) setError(error.message);
      else setSent(true);
    } finally {
      setPending(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-mist px-4">
      <div className="w-full max-w-sm rounded-xl border border-brand-line bg-white p-8 shadow-sm">
        <p className="text-sm font-bold text-brand-navy">Ufirst Ops</p>
        <p className="mt-1 text-sm text-brand-muted">
          Sign in with your Flow account email.
        </p>

        {sent ? (
          <p className="mt-6 text-sm text-brand-muted">
            Check <span className="font-medium text-brand-navy">{email}</span> for a
            sign-in link.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="mt-6 space-y-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@ufirst.co"
              className="w-full rounded-md border border-brand-line px-3 py-2 text-sm focus:border-brand-navy focus:outline-none"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-md bg-brand-navy px-3 py-2 text-sm font-medium text-white hover:bg-brand-ink disabled:opacity-60"
            >
              {pending ? "Sending…" : "Send sign-in link"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
