"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requirePlatformAdmin } from "@/lib/require-admin";

// Every write here touches feature_flags or feature_flag_overrides, which
// fires the bump_platform_config_version trigger (migration 0077) — every
// open customer browser tab picks this up on its next 60s poll and offers
// a refresh, with zero extra code needed on this side.

export async function createFlag(formData: FormData): Promise<void> {
  await requirePlatformAdmin();
  const key = String(formData.get("key") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!key) return;

  await createAdminClient()
    .from("feature_flags")
    .insert({ key, description, global_enabled: false });

  revalidatePath("/flags");
}

export async function setGlobalEnabled(formData: FormData): Promise<void> {
  await requirePlatformAdmin();
  const key = String(formData.get("key") ?? "");
  const enabled = formData.get("enabled") === "true";
  if (!key) return;

  await createAdminClient()
    .from("feature_flags")
    .update({ global_enabled: enabled, updated_at: new Date().toISOString() })
    .eq("key", key);

  revalidatePath("/flags");
}

export async function addOverride(formData: FormData): Promise<void> {
  await requirePlatformAdmin();
  const flagKey = String(formData.get("flag_key") ?? "");
  const organizationId = String(formData.get("organization_id") ?? "");
  const enabled = formData.get("enabled") === "true";
  if (!flagKey || !organizationId) return;

  await createAdminClient()
    .from("feature_flag_overrides")
    .upsert(
      { flag_key: flagKey, organization_id: organizationId, enabled, updated_at: new Date().toISOString() },
      { onConflict: "flag_key,organization_id" }
    );

  revalidatePath("/flags");
}

export async function removeOverride(formData: FormData): Promise<void> {
  await requirePlatformAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await createAdminClient().from("feature_flag_overrides").delete().eq("id", id);

  revalidatePath("/flags");
}
