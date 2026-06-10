import { createBrowserClient } from "@supabase/ssr";

// Browser-side client. Used in client components for sign-in / password change.
// Reads/writes are still bounded by RLS — this carries the anon key only.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
