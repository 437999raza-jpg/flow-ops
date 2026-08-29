"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/lib/auth-actions";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/customers", label: "Customers" },
  { href: "/support", label: "Support" },
  { href: "/costs", label: "Costs" },
  { href: "/flags", label: "Flags" },
];

export function NavShell({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = LINKS.slice()
    .reverse()
    .find((l) => (l.href === "/" ? pathname === "/" : pathname.startsWith(l.href)))?.href;

  return (
    <div className="flex min-h-screen bg-brand-mist">
      <aside className="flex w-56 flex-col justify-between border-r border-brand-line bg-white px-4 py-6">
        <div>
          <div className="mb-6 px-2">
            <p className="text-sm font-bold text-brand-navy">Ufirst Ops</p>
            <p className="text-xs text-brand-muted">Internal only</p>
          </div>
          <nav className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-md px-2 py-1.5 text-sm font-medium ${
                  active === l.href
                    ? "bg-brand-navy text-white"
                    : "text-brand-muted hover:bg-brand-mist hover:text-brand-navy"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="border-t border-brand-line pt-3">
          <p className="truncate px-2 text-xs text-brand-muted">{email}</p>
          <form action={signOut}>
            <button
              type="submit"
              className="mt-1 w-full rounded-md px-2 py-1.5 text-left text-sm text-brand-muted hover:bg-brand-mist"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-x-auto p-8">{children}</main>
    </div>
  );
}
