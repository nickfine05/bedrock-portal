import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Creator } from "@/lib/types";

export function isAdminEmail(email?: string | null): boolean {
  const admin = process.env.ADMIN_EMAIL;
  return Boolean(email && admin && email.toLowerCase() === admin.toLowerCase());
}

// The current authenticated user, or null.
export async function getUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

// The creator row mapped to the current user, via RLS (creator reads own row).
export async function getCurrentCreator(): Promise<Creator | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("creators")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  return (data as Creator) ?? null;
}

// Guard for admin-only pages. Redirects logged-out users to /login and any
// non-admin session to /portal. Returns the verified admin email.
export async function requireAdmin(): Promise<string> {
  const user = await getUser();
  if (!user) redirect("/login");
  if (!isAdminEmail(user.email)) redirect("/portal");
  return user.email!;
}
