"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ChangePasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setStatus("saving");
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
      setStatus("idle");
      return;
    }
    setPassword("");
    setConfirm("");
    setStatus("done");
  }

  return (
    <form onSubmit={onSubmit} style={{ maxWidth: 360 }}>
      <div style={{ marginBottom: "1rem" }}>
        <label className="field-label" htmlFor="new-password">New password</label>
        <input
          id="new-password"
          className="input"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <div style={{ marginBottom: "1.25rem" }}>
        <label className="field-label" htmlFor="confirm-password">Confirm</label>
        <input
          id="confirm-password"
          className="input"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />
      </div>

      {error && <p className="meta" style={{ color: "var(--body)", marginBottom: "1rem" }}>— {error}</p>}
      {status === "done" && (
        <p className="meta" style={{ color: "var(--sage)", marginBottom: "1rem" }}>— Password updated.</p>
      )}

      <button type="submit" className="btn btn--sage" disabled={status === "saving"}>
        {status === "saving" ? "Saving…" : "Update password"}
      </button>
    </form>
  );
}
