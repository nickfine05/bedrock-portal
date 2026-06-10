import { getCurrentCreator } from "@/lib/auth";
import ChangePasswordForm from "./ChangePasswordForm";
import { fmtUSD } from "@/lib/money";

export default async function SettingsPage() {
  const creator = (await getCurrentCreator())!;

  return (
    <main style={{ paddingBottom: "5rem", maxWidth: 560 }}>
      <section className="section-head">
        <p className="eyebrow">Settings</p>
        <h1 style={{ margin: 0 }}>Account.</h1>
      </section>

      <div className="ledger" style={{ marginBottom: "2.5rem" }}>
        <div className="ledger-row">
          <span className="label">Name</span>
          <span className="value" style={{ fontSize: "1.1rem" }}>{creator.name}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Email</span>
          <span className="value" style={{ fontSize: "1.1rem" }}>{creator.email}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Niche</span>
          <span className="value" style={{ fontSize: "1.1rem" }}>{creator.niche ?? "—"}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Monthly fee</span>
          <span className="value" style={{ fontSize: "1.1rem" }}>{fmtUSD(creator.monthly_fee)}</span>
        </div>
      </div>

      <p className="eyebrow" style={{ marginBottom: "1rem" }}>Change password</p>
      <ChangePasswordForm />
    </main>
  );
}
