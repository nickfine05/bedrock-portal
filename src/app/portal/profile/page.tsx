import { redirect } from "next/navigation";
import { getCurrentCreator } from "@/lib/auth";
import ProfileForm, { type EditableProfile } from "./ProfileForm";
import ChangePasswordForm from "../settings/ChangePasswordForm";

export default async function ProfilePage() {
  const creator = await getCurrentCreator();
  if (!creator) redirect("/no-access");

  // Seed the form with current values, as strings (blank where unset).
  const initial: EditableProfile = {
    niche: creator.niche ?? "",
    instagram_url: creator.instagram_url ?? "",
    tiktok_url: creator.tiktok_url ?? "",
    youtube_url: creator.youtube_url ?? "",
    monthly_gmv: creator.monthly_gmv != null ? String(creator.monthly_gmv) : "",
    follower_count: creator.follower_count != null ? String(creator.follower_count) : "",
    bio: creator.bio ?? "",
  };

  return (
    <main style={{ paddingBottom: "5rem", maxWidth: 620 }}>
      <section className="section-head">
        <p className="eyebrow">Profile</p>
        <h1 style={{ margin: "0 0 0.5rem" }}>Your stuff.</h1>
        <p className="meta">Keep this current — it&rsquo;s what brands and the Bedrock team see.</p>
      </section>

      {/* Editable — the seven self-update fields */}
      <ProfileForm initial={initial} />

      {/* Read-only — managed by Bedrock */}
      <section style={{ marginTop: "3rem" }}>
        <p className="eyebrow" style={{ marginBottom: "0.4rem" }}>Managed by Bedrock</p>
        <p className="meta" style={{ margin: "0 0 1rem" }}>
          These are set by the Bedrock team. Need a change? Just reach out.
        </p>
        <div className="card">
          <div className="managed-row">
            <span className="field-label" style={{ margin: 0 }}>Name</span>
            <span className="value">{creator.name}</span>
          </div>
          <div className="managed-row">
            <span className="field-label" style={{ margin: 0 }}>Email</span>
            <span className="value">{creator.email}</span>
          </div>
          <div className="managed-row">
            <span className="field-label" style={{ margin: 0 }}>Status</span>
            <span
              className="tag"
              style={
                creator.status === "active"
                  ? { background: "var(--sage)", color: "#0a0a0a", borderColor: "var(--sage)" }
                  : { color: "var(--mono)" }
              }
            >
              {creator.status === "active" ? "Active" : "Paused"}
            </span>
          </div>
        </div>
      </section>

      {/* Change password — kept here as a subsection */}
      <section style={{ marginTop: "3rem" }}>
        <p className="eyebrow" style={{ marginBottom: "0.4rem" }}>Password</p>
        <p className="meta" style={{ margin: "0 0 1rem" }}>Update the password you use to sign in.</p>
        <ChangePasswordForm />
      </section>
    </main>
  );
}
