import "server-only";
import { createClient } from "@supabase/supabase-js";

// Service-role client. BYPASSES RLS — server-only, never import in a client
// component. Used exclusively for admin operations (creating creator auth users,
// full read/write on both tables), and only after the caller's session email
// has been verified against ADMIN_EMAIL.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    }
  );
}
