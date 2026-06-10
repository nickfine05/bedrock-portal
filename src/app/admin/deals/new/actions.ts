"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

// Creates a deal in `pending` and drops the admin onto its detail page.
export async function createDeal(formData: FormData) {
  await requireAdmin();

  const creator_id = String(formData.get("creator_id") ?? "");
  const brand_name = String(formData.get("brand_name") ?? "").trim();
  const retainer_amount = Number(formData.get("retainer_amount"));
  const platform_cut_pct = formData.get("platform_cut_pct")
    ? Number(formData.get("platform_cut_pct"))
    : 40;
  const deliverables = String(formData.get("deliverables") ?? "").trim() || null;
  const term_length = String(formData.get("term_length") ?? "").trim() || null;
  const admin_notes = String(formData.get("admin_notes") ?? "").trim() || null;

  if (!creator_id || !brand_name || !retainer_amount) {
    throw new Error("Creator, brand, and retainer are required.");
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("deals")
    .insert({
      creator_id,
      brand_name,
      retainer_amount,
      platform_cut_pct,
      deliverables,
      term_length,
      admin_notes,
      status: "pending",
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  redirect(`/admin/deals/${data.id}`);
}
