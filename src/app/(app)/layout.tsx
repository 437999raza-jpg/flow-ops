import { requirePlatformAdmin } from "@/lib/require-admin";
import { NavShell } from "@/components/NavShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePlatformAdmin();
  return <NavShell email={user.email ?? ""}>{children}</NavShell>;
}
