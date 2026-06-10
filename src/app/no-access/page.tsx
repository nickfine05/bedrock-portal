import SignOutButton from "@/components/SignOutButton";
import { getUser } from "@/lib/auth";
import { redirect } from "next/navigation";

// A valid login with no matching creator record. Clean, declarative dead-end.
export default async function NoAccessPage() {
  const user = await getUser();
  if (!user) redirect("/login");

  return (
    <main className="shell" style={{ maxWidth: 520, paddingTop: "9vh" }}>
      <div className="topbar-brand" style={{ marginBottom: "3rem" }}>
        <span className="brandmark" aria-hidden="true" />
        <span className="wordmark">Bedrock Commerce</span>
      </div>

      <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>00 · No engagement</p>
      <h1 style={{ marginTop: 0 }}>No access yet.</h1>
      <p style={{ color: "var(--body)", maxWidth: "40ch" }}>
        This account is authenticated but not attached to a creator engagement.
        The operating partner provisions access.
      </p>

      <hr className="hairline" style={{ margin: "2rem 0 1.25rem" }} />
      <p className="meta" style={{ marginBottom: "1.25rem" }}>
        Signed in as {user.email}
      </p>
      <SignOutButton />
    </main>
  );
}
