"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfile, type ProfileInput } from "./actions";

// Only the seven editable fields — mirrors CREATOR_PROFILE_FIELDS. The read-only
// fields (name, email, monthly fee, status) live on the page, not in this form,
// so they can never be part of a submit.
export type EditableProfile = {
  niche: string;
  instagram_url: string;
  tiktok_url: string;
  youtube_url: string;
  monthly_gmv: string;
  follower_count: string;
  bio: string;
};

export default function ProfileForm({ initial }: { initial: EditableProfile }) {
  const router = useRouter();
  const [form, setForm] = useState<EditableProfile>(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof EditableProfile>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    // Any edit clears a previous "Saved!" so it never reads as stale.
    if (status === "done") setStatus("idle");
  }

  function clientCheck(): string | null {
    for (const k of ["instagram_url", "tiktok_url", "youtube_url"] as const) {
      const v = form[k].trim();
      if (v && !/^https?:\/\/.+/i.test(v)) {
        return "Those social links need to start with https:// — or you can leave them blank.";
      }
    }
    for (const k of ["monthly_gmv", "follower_count"] as const) {
      const v = form[k].trim();
      if (v !== "" && (!Number.isFinite(Number(v)) || Number(v) < 0)) {
        return "Monthly GMV and follower count should be numbers that are zero or more.";
      }
    }
    return null;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const localError = clientCheck();
    if (localError) {
      setError(localError);
      return;
    }

    setStatus("saving");
    const payload: ProfileInput = { ...form };
    const res = await updateProfile(payload);

    if (!res.ok) {
      setError(res.error);
      setStatus("idle");
      return;
    }
    setStatus("done");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <Field label="Niche" htmlFor="niche">
        <input
          id="niche"
          className="input"
          placeholder="e.g. Skincare & beauty"
          value={form.niche}
          onChange={(e) => set("niche", e.target.value)}
        />
      </Field>

      <Field label="Bio" htmlFor="bio">
        <textarea
          id="bio"
          className="input"
          rows={3}
          placeholder="A sentence or two about you and your audience."
          value={form.bio}
          onChange={(e) => set("bio", e.target.value)}
        />
      </Field>

      <div className="profile-grid">
        <Field label="Instagram" htmlFor="instagram_url">
          <input
            id="instagram_url"
            className="input"
            inputMode="url"
            placeholder="https://instagram.com/you"
            value={form.instagram_url}
            onChange={(e) => set("instagram_url", e.target.value)}
          />
        </Field>
        <Field label="TikTok" htmlFor="tiktok_url">
          <input
            id="tiktok_url"
            className="input"
            inputMode="url"
            placeholder="https://tiktok.com/@you"
            value={form.tiktok_url}
            onChange={(e) => set("tiktok_url", e.target.value)}
          />
        </Field>
        <Field label="YouTube" htmlFor="youtube_url">
          <input
            id="youtube_url"
            className="input"
            inputMode="url"
            placeholder="https://youtube.com/@you"
            value={form.youtube_url}
            onChange={(e) => set("youtube_url", e.target.value)}
          />
        </Field>
      </div>

      <div className="profile-grid">
        <Field label="Monthly GMV ($)" htmlFor="monthly_gmv">
          <input
            id="monthly_gmv"
            className="input"
            inputMode="numeric"
            placeholder="e.g. 25000"
            value={form.monthly_gmv}
            onChange={(e) => set("monthly_gmv", e.target.value)}
          />
        </Field>
        <Field label="Followers" htmlFor="follower_count">
          <input
            id="follower_count"
            className="input"
            inputMode="numeric"
            placeholder="e.g. 120000"
            value={form.follower_count}
            onChange={(e) => set("follower_count", e.target.value)}
          />
        </Field>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
        <button type="submit" className="btn btn--sage" disabled={status === "saving"}>
          {status === "saving" ? "Saving…" : "Save changes"}
        </button>
        {status === "done" && <span className="save-ok">Saved! 🎉</span>}
        {error && <span className="meta" style={{ color: "var(--decline)" }}>{error}</span>}
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: "1.25rem" }}>
      <label className="field-label" htmlFor={htmlFor} style={{ display: "block", marginBottom: "0.45rem" }}>
        {label}
      </label>
      {children}
    </div>
  );
}
