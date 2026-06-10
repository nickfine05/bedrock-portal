import { redirect } from "next/navigation";
import { getUser, isAdminEmail } from "@/lib/auth";

// Root router: logged out → /login, admin → /admin, creator → /portal.
export default async function Home() {
  const user = await getUser();
  if (!user) redirect("/login");
  if (isAdminEmail(user.email)) redirect("/admin");
  redirect("/portal");
}
