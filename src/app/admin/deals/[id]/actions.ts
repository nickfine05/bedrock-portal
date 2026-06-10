"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DealStatus } from "@/lib/types";

const VALID: DealStatus[] = ["pending", "negotiating", "accepted", "declined", "confirmed"];

// Lock the deal in.
export async function confirmDeal(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const admin = createAdminClient();
  const { error } = await admin.from("deals").update({ status: "confirmed" }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/admin/deals/${id}`);
  revalidatePath("/admin");
  redirect(`/admin/deals/${id}`);
}

// Edit terms and/or bounce the deal back to the creator at a chosen status.
export async function reviseDeal(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as DealStatus;
  if (!VALID.includes(status)) throw new Error("Invalid status.");

  const admin = createAdminClient();
  const { error } = await admin
    .from("deals")
    .update({
      brand_name: String(formData.get("brand_name") ?? "").trim(),
      retainer_amount: Number(formData.get("retainer_amount")),
      platform_cut_pct: Number(formData.get("platform_cut_pct")),
      deliverables: String(formData.get("deliverables") ?? "").trim() || null,
      term_length: String(formData.get("term_length") ?? "").trim() || null,
      admin_notes: String(formData.get("admin_notes") ?? "").trim() || null,
      status,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath(`/admin/deals/${id}`);
  revalidatePath("/admin");
  redirect(`/admin/deals/${id}`);
}
