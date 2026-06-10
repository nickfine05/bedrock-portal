"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createCreator, type CreateCreatorState } from "./actions";

const initial: CreateCreatorState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn--sage" disabled={pending}>
      {pending ? "Provisioning…" : "Add creator"}
    </button>
  );
}

export default function AddCreatorForm() {
  const [state, formAction] = useFormState(createCreator, initial);

  return (
    <div>
      {state.status === "success" && (
        <div className="invert" style={{ marginBottom: "1.5rem" }}>
          <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Credentials — shown once</p>
          <h3 style={{ margin: "0 0 0.75rem" }}>{state.name} provisioned.</h3>
          <p className="meta" style={{ margin: "0 0 0.25rem", color: "#4a4a44" }}>
            Email — {state.email}
          </p>
          <p className="meta" style={{ margin: 0, color: "#4a4a44" }}>
            Temp password — <span style={{ color: "var(--deep)" }}>{state.password}</span>
          </p>
          <p className="audit" style={{ color: "#6b6b62" }}>
            Pass these to the creator securely. They won't be shown again. The
            creator can change the password under Settings.
          </p>
        </div>
      )}

      {state.status === "error" && (
        <p className="meta" style={{ color: "var(--body)", marginBottom: "1rem" }}>
          — {state.message}
        </p>
      )}

      <form action={formAction}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
          <div>
            <label className="field-label" htmlFor="name">Name</label>
            <input id="name" name="name" className="input" required />
          </div>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="input" required />
          </div>
          <div>
            <label className="field-label" htmlFor="niche">Niche</label>
            <input id="niche" name="niche" className="input" placeholder="e.g. Fitness" />
          </div>
          <div>
            <label className="field-label" htmlFor="monthly_fee">Monthly fee ($)</label>
            <input id="monthly_fee" name="monthly_fee" type="number" min={0} step={25} className="input" defaultValue={100} />
          </div>
        </div>

        <div style={{ marginBottom: "1.25rem", maxWidth: 320 }}>
          <label className="field-label" htmlFor="password">
            Temp password — leave blank to auto-generate
          </label>
          <input id="password" name="password" className="input" placeholder="auto-generate" />
        </div>

        <SubmitButton />
      </form>
    </div>
  );
}
