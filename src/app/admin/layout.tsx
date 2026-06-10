import Topbar from "@/components/Topbar";
import { requireAdmin } from "@/lib/auth";

// Every admin route is per-request: it reads the session and queries Supabase.
// Force dynamic so the build never attempts to prerender (and never constructs
// a Supabase client without runtime env).
export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const email = await requireAdmin();

  return (
    <div className="shell">
      <Topbar
        context="Operating partner"
        email={email}
        nav={[
          { href: "/admin", label: "Overview" },
          { href: "/admin/creators", label: "Creators" },
          { href: "/admin/deals/new", label: "New deal" },
        ]}
      />
      {children}
    </div>
  );
}
