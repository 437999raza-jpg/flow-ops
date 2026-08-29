import { signOut } from "@/lib/auth-actions";

export default function NotAuthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-mist px-4">
      <div className="w-full max-w-sm rounded-xl border border-brand-line bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold text-brand-navy">Not authorized</p>
        <p className="mt-2 text-sm text-brand-muted">
          This account isn&apos;t on the Ufirst Ops allow-list. If you think that&apos;s
          wrong, check <span className="font-mono">PLATFORM_ADMIN_EMAILS</span>.
        </p>
        <form action={signOut} className="mt-4">
          <button
            type="submit"
            className="text-sm font-medium text-brand-navy hover:underline"
          >
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}
