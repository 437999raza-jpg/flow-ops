import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requirePlatformAdmin } from "@/lib/require-admin";
import { isPlatformAdmin } from "@/lib/platform-admin";
import { postSupportReply } from "@/lib/support-actions";

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

export default async function SupportThreadPage({ params }: { params: { orgId: string } }) {
  const user = await requirePlatformAdmin();
  const admin = createAdminClient();

  const { data: org } = await admin
    .from("organizations")
    .select("id, name")
    .eq("id", params.orgId)
    .maybeSingle();
  if (!org) notFound();

  const { data: messages } = await admin
    .from("support_messages")
    .select("id, author_id, body, created_at")
    .eq("organization_id", org.id)
    .order("created_at", { ascending: true });

  const authorIds = [...new Set((messages ?? []).map((m) => m.author_id).filter((id): id is string => !!id))];
  const [{ data: profiles }, { data: authUsers }] = await Promise.all([
    authorIds.length > 0
      ? admin.from("profiles").select("id, full_name").in("id", authorIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string | null }[] }),
    authorIds.length > 0 ? admin.auth.admin.listUsers({ page: 1, perPage: 1000 }) : Promise.resolve({ data: { users: [] } }),
  ]);
  const nameById = new Map((profiles ?? []).map((p) => [p.id, p.full_name ?? "Someone"]));
  const emailById = new Map((authUsers?.users ?? []).map((u) => [u.id, u.email ?? null]));

  // Opening the thread marks it read — same "viewing it is acknowledging
  // it" behavior as an email client, so the Support inbox's unread dot
  // clears without a separate "mark as read" click.
  await admin
    .from("support_thread_state")
    .upsert({ organization_id: org.id, last_read_at: new Date().toISOString() });

  return (
    <div className="max-w-2xl">
      <Link href="/support" className="text-sm text-brand-navy hover:underline">
        ← Support
      </Link>
      <h1 className="mt-2 text-xl font-bold text-brand-navy">{org.name}</h1>

      <div className="mt-6 space-y-3 rounded-xl border border-brand-line bg-white p-4">
        {(messages ?? []).length === 0 && (
          <p className="text-sm text-brand-muted">No messages yet.</p>
        )}
        {(messages ?? []).map((m) => {
          const isMe = m.author_id === user.id;
          const isSupport = isPlatformAdmin(m.author_id ? emailById.get(m.author_id) ?? null : null);
          return (
            <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                  isMe ? "bg-brand-navy text-white" : "bg-brand-mist text-brand-ink"
                }`}
              >
                <p className="text-[11px] font-medium opacity-70">
                  {m.author_id ? nameById.get(m.author_id) ?? "Someone" : "Someone"}
                  {isSupport ? " · Support" : ""} · {fmtDate(m.created_at)}
                </p>
                <p className="mt-0.5 whitespace-pre-wrap">{m.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      <form action={postSupportReply} className="mt-4 flex gap-2">
        <input type="hidden" name="organization_id" value={org.id} />
        <input
          type="text"
          name="body"
          required
          placeholder="Reply…"
          className="flex-1 rounded-md border border-brand-line px-3 py-2 text-sm focus:border-brand-navy focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-md bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-ink"
        >
          Send
        </button>
      </form>
    </div>
  );
}
