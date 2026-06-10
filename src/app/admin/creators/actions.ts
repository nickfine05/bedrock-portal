"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export type CreateCreatorState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "success"; name: string; email: string; password: string };

// Unambiguous alphabet (no 0/O/1/l/I) so credentials are safe to read aloud.
function genPassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const arr = new Uint32Array(16);
  globalThis.crypto.getRandomValues(arr);
  return Array.from(arr, (n) => alphabet[n % alphabet.length]).join("");
}

// Creates the Supabase auth user AND the creators row, then returns the
// credentials to show the admin once. On row-insert failure (e.g. duplicate
// email) the just-created auth user is deleted so nothing is left orphaned.
export async function createCreator(
  _prev: CreateCreatorState,
  formData: FormData
): Promise<CreateCreatorState> {
  await requireAdmin();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const niche = String(formData.get("niche") ?? "").trim() || null;
  const monthlyFee = formData.get("monthly_fee")
    ? Number(formData.get("monthly_fee"))
    : 100;
  let password = String(formData.get("password") ?? "").trim();

  if (!name || !email) {
    return { status: "error", message: "Name and email are required." };
  }
  if (password && password.length < 8) {
    return { status: "error", message: "Temp password must be at least 8 characters." };
  }
  if (!password) password = genPassword();

  const admin = createAdminClient();

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // no verification email; admin hands off credentials
  });
  if (createErr || !created?.user) {
    return { status: "error", message: createErr?.message ?? "Could not create auth user." };
  }

  const { error: insertErr } = await admin.from("creators").insert({
    user_id: created.user.id,
    name,
    email,
    niche,
    monthly_fee: monthlyFee,
  });

  if (insertErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { status: "error", message: insertErr.message };
  }

  revalidatePath("/admin/creators");
  revalidatePath("/admin");
  return { status: "success", name, email, password };
}
