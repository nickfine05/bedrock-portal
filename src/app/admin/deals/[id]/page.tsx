import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import StatusTag from "@/components/StatusTag";
import { fmtUSD, platformCut, creatorTake } from "@/lib/money";
import { DEAL_STATUS_LABELS, type DealStatus, type DealWithCreator } from "@/lib/types";
import { confirmDeal, reviseDeal } from "./actions";

const REVISE_STATUSES: DealStatus[] = ["pending", "negotiating", "accepted", "declined", "confirmed"];

export default async function AdminDealDetail({ params }: { params: { id: string } }) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("deals")
    .select("*, creators(id, name, email)")
    .eq("id", params.id)
    .maybeSingle();

  const deal = data as DealWithCreator | null;
  if (!deal) notFound();

  const retainer = Number(deal.retainer_amount);
  const cutPct = Number(deal.platform_cut_pct);
  const cut = platformCut(retainer, cutPct);
  const take = creatorTake(retainer, cutPct);
  const hasCounter = deal.creator_counter_amount != null;
  const awaiting = deal.status === "accepted" || deal.status === "negotiating";

  return (
    <main style={{ paddingBottom: "5rem" }}>
      <div style={{ paddingTop: "1.5rem" }}>
        <Link href="/admin" className="cta" style={{ fontSize: "0.85rem" }}>
          <span className="cta-arrow" style={{ transform: "rotate(180deg)" }} />
          <span className="meta">Overview</span>
        </Link>
      </div>

      <section className="section-head">
        <p className="eyebrow">Deal</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: "0 0 0.3rem" }}>{deal.brand_name}</h1>
            <p className="meta" style={{ margin: 0 }}>
              {deal.creators?.name ?? "—"} · {deal.creators?.email ?? ""}
            </p>
          </div>
          <StatusTag status={deal.status} />
        </div>
      </section>

      {/* Split ledger */}
      <div className="ledger" style={{ marginBottom: "2rem" }}>
        <div className="ledger-head">
          <span className="mono">Retainer split</span>
          <span className="mono">{deal.term_length ?? "—"}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Gross retainer</span>
          <span className="value">{fmtUSD(retainer)}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Platform cut — {cutPct}%</span>
          <span className="value value--sage">{fmtUSD(cut)}</span>
        </div>
        <div className="ledger-total">
          <span className="label">Creator take</span>
          <span className="value">{fmtUSD(take)}</span>
        </div>
        <p className="audit">Platform cut is Bedrock's monthly retention on this engagement.</p>
      </div>

      {/* Creator's response */}
      {hasCounter && (
        <div className="card" style={{ marginBottom: "2rem", borderColor: "var(--sage)" }}>
          <p className="mono" style={{ marginTop: 0 }}>Creator counter</p>
          <p className="num num--lg" style={{ margin: "0.25rem 0 0.5rem" }}>{fmtUSD(deal.creator_counter_amount)}</p>
          {deal.creator_counter_notes && (
            <p style={{ color: "var(--body)", margin: 0 }}>{deal.creator_counter_notes}</p>
          )}
        </div>
      )}

      {/* The confirm decision — the one inversion island. */}
      {awaiting && (
        <div className="invert" style={{ marginBottom: "2.5rem" }}>
          <p className="eyebrow" style={{ marginBottom: "0.5rem" }}>Decision</p>
          <h2 style={{ margin: "0 0 0.5rem" }}>
            {deal.status === "accepted" ? "Creator accepted." : "Creator countered."}
          </h2>
          <p className="meta" style={{ color: "#4a4a44", marginBottom: "1.25rem" }}>
            Confirm to lock this into the operating book.
          </p>
          <form action={confirmDeal}>
            <input type="hidden" name="id" value={deal.id} />
            <button type="submit" className="btn btn--invert">Confirm engagement</button>
          </form>
        </div>
      )}

      {/* Edit / bounce back */}
      <section className="section-head">
        <p className="eyebrow">Revise</p>
        <h2 style={{ margin: 0 }}>Edit terms — bounce back.</h2>
      </section>

      <form action={reviseDeal} style={{ maxWidth: 680 }}>
        <input type="hidden" name="id" value={deal.id} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
          <div>
            <label className="field-label" htmlFor="brand_name">Brand</label>
            <input id="brand_name" name="brand_name" className="input" defaultValue={deal.brand_name} required />
          </div>
          <div>
            <label className="field-label" htmlFor="term_length">Term length</label>
            <input id="term_length" name="term_length" className="input" defaultValue={deal.term_length ?? ""} />
          </div>
          <div>
            <label className="field-label" htmlFor="retainer_amount">Retainer ($)</label>
            <input id="retainer_amount" name="retainer_amount" type="number" min={0} step={50} className="input" defaultValue={retainer} required />
          </div>
          <div>
            <label className="field-label" htmlFor="platform_cut_pct">Platform cut (%)</label>
            <input id="platform_cut_pct" name="platform_cut_pct" type="number" min={0} max={100} step={1} className="input" defaultValue={cutPct} />
          </div>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label className="field-label" htmlFor="deliverables">Deliverables</label>
          <textarea id="deliverables" name="deliverables" className="input" rows={3} defaultValue={deal.deliverables ?? ""} />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label className="field-label" htmlFor="admin_notes">Internal notes</label>
          <textarea id="admin_notes" name="admin_notes" className="input" rows={2} defaultValue={deal.admin_notes ?? ""} />
        </div>

        <div style={{ marginBottom: "1.5rem", maxWidth: 280 }}>
          <label className="field-label" htmlFor="status">Set status</label>
          <select id="status" name="status" className="input" defaultValue={deal.status}>
            {REVISE_STATUSES.map((s) => (
              <option key={s} value={s}>{DEAL_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="btn">Save revision</button>
      </form>
    </main>
  );
}
