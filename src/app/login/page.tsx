import { redirect } from "next/navigation";
import { getUser, isAdminEmail } from "@/lib/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  // Already signed in? Skip the form.
  const user = await getUser();
  if (user) redirect(isAdminEmail(user.email) ? "/admin" : "/portal");

  return (
    <main className="shell" style={{ maxWidth: 460, paddingTop: "9vh", paddingBottom: "6rem" }}>
      <div className="topbar-brand" style={{ marginBottom: "3rem" }}>
        <span className="brandmark" aria-hidden="true" />
        <span className="wordmark">Bedrock Commerce</span>
      </div>

      <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>01 · Access</p>
      <h1 style={{ marginTop: 0, marginBottom: "0.5rem" }}>Operating portal.</h1>
      <p className="meta" style={{ marginBottom: "2.25rem" }}>
        Numbers, not narratives. Sign in to continue.
      </p>

      <LoginForm />

      <hr className="hairline" style={{ marginTop: "2.5rem" }} />
      <p className="audit" style={{ marginTop: "1rem" }}>
        Access is provisioned by the operating partner. No self-registration.
      </p>
    </main>
  );
}
