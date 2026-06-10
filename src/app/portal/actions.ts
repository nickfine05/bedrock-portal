"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type DealAction = "accept" | "decline" | "negotiate";
export type DealResponseResult = { ok: true } | { ok: false; error: string };

// Single source of truth for a creator responding to a deal — accept, decline,
// or negotiate. The Review deck (swipe + buttons) is the only caller; there is
// no second accept/decline implementation anywhere.
//
// Writes go through the RLS-bound server client. The deals update policy
// restricts rows to the creator's own deals, and the column GRANT (migration
// 0001) restricts writes to exactly status / creator_counter_amount /
// creator_counter_notes — so even a forged request can't reach another
// creator's deal or any other column. We pass only those three.
export async function respondToDeal(input: {
  id: string;
  action: DealAction;
  counterAmount?: number | null;
  counterNotes?: string | null;
}): Promise<DealResponseResult> {
  const { id, action } = input;

  let patch: Record<string, unknown>;
  if (action === "accept") {
    patch = { status: "accepted" };
  } else if (action === "decline") {
    patch = { status: "declined" };
  } else {
    const amount =
      input.counterAmount != null && Number.isFinite(input.counterAmount)
        ? input.counterAmount
        : null;
    const notes = (input.counterNotes ?? "").trim();
    patch = {
      status: "negotiating",
      creator_counter_amount: amount,
      creator_counter_notes: notes || null,
    };
  }

  const supabase = createClient();
  const { error } = await supabase.from("deals").update(patch).eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/portal");
  revalidatePath(`/portal/deals/${id}`);
  return { ok: true };
}
