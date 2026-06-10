import { redirect } from "next/navigation";
import Topbar from "@/components/Topbar";
import { getUser, getCurrentCreator, isAdminEmail } from "@/lib/auth";

// Per-request: reads the session and the creator's own deals via RLS.
export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/login");
  if (isAdminEmail(user.email)) redirect("/admin");

  const creator = await getCurrentCreator();
  if (!creator) redirect("/no-access");

  return (
    // `.portal-warm` scopes the warmer creator design language (rounded, soft
    // shadows, sage-forward, friendly Inter labels). Admin never gets this class.
    <div className="shell portal-warm">
      <Topbar
        context="Creator"
        email={user.email}
        nav={[
          { href: "/portal", label: "Review" },
          { href: "/portal/retainers", label: "Retainers" },
          { href: "/portal/financials", label: "Financials" },
          { href: "/portal/profile", label: "Profile" },
        ]}
      />
      {children}
    </div>
  );
}
