"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requirePlatformAdmin } from "@/lib/require-admin";

// Writes support_messages via the SERVICE-ROLE client, not the signed-in
// user's own session — that session isn't a member of the customer's org,
// so it would fail is_org_member(organization_id) under normal RLS. This
// is the entire point of building this app: reply without joining.
export async function postSupportReply(formData: FormData): Promise<void> {
  const user = await requirePlatformAdmin();
  const organizationId = String(formData.get("organization_id") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!organizationId || !body) return;

  const admin = createAdminClient();
  await admin.from("support_messages").insert({
    organization_id: organizationId,
    author_id: user.id,
    body,
  });
  await admin
    .from("support_thread_state")
    .upsert({ organization_id: organizationId, last_read_at: new Date().toISOString() });

  revalidatePath(`/support/${organizationId}`);
  revalidatePath("/support");
}
