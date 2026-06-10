import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StatusTag from "@/components/StatusTag";
import { fmtUSD, platformCut, creatorTake } from "@/lib/money";
import type { Deal } from "@/lib/types";

export default async function DealDetail({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data } = await supabase
    .from("deals")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  const deal = data as Deal | null;
  if (!deal) notFound(); // RLS hides other creators' deals → treated as not found

  const retainer = Number(deal.retainer_amount);
  const cutPct = Number(deal.platform_cut_pct);
  const cut = platformCut(retainer, cutPct);
  const take = creatorTake(retainer, cutPct);

  // This page is read-only. Acting on a deal happens in the Review deck — the
  // single accept/decline/negotiate surface — so there's no action panel here.
  const note =
    deal.status === "pending"
      ? "Waiting on you — head to the Review tab to respond."
      : deal.status === "negotiating"
      ? "Your counter's in — waiting to hear back from the Bedrock team."
      : deal.status === "accepted"
      ? "You accepted — the Bedrock team is locking it in."
      : deal.status === "confirmed"
      ? "You're locked in on this one 🎉"
      : "You passed on this one.";

  return (
    <main style={{ paddingBottom: "5rem" }}>
      <div style={{ paddingTop: "1.5rem" }}>
        <Link href="/portal" className="cta" style={{ fontSize: "0.85rem" }}>
          <span className="cta-arrow" style={{ transform: "rotate(180deg)" }} />
          <span className="meta">Back to your deals</span>
        </Link>
      </div>

      <section className="section-head">
        <p className="eyebrow">Deal</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", flexWrap: "wrap" }}>
          <h1 style={{ margin: 0 }}>{deal.brand_name}</h1>
          <StatusTag status={deal.status} />
        </div>
      </section>

      {/* The take, made unmissable: a small split ledger. */}
      <div className="ledger" style={{ marginBottom: "2.5rem" }}>
        <div className="ledger-head">
          <span className="mono">The split</span>
          <span className="mono">{deal.term_length ?? "—"}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Monthly retainer</span>
          <span className="value">{fmtUSD(retainer)}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Bedrock&rsquo;s cut — {cutPct}%</span>
          <span className="value">− {fmtUSD(cut)}</span>
        </div>
        <div className="ledger-total">
          <span className="label">Your take</span>
          <span className="value value--sage">{fmtUSD(take)}</span>
        </div>
        <p className="audit">
          Your take is the monthly retainer minus Bedrock&rsquo;s cut.
        </p>
      </div>

      {/* Terms */}
      <div style={{ display: "grid", gap: "1.25rem", marginBottom: "1.5rem" }}>
        <Field label="Deliverables" value={deal.deliverables} />
        <Field label="Term length" value={deal.term_length} />
      </div>

      {/* Surface the creator's own prior counter, if any. */}
      {deal.creator_counter_amount != null && (
        <div className="card" style={{ marginBottom: "1.5rem" }}>
          <p className="field-label" style={{ marginTop: 0, marginBottom: "0.4rem" }}>Your counter</p>
          <p className="take-num" style={{ fontSize: "1.8rem", margin: "0 0 0.5rem" }}>
            {fmtUSD(deal.creator_counter_amount)}
          </p>
          {deal.creator_counter_notes && (
            <p style={{ color: "var(--body)", margin: 0 }}>{deal.creator_counter_notes}</p>
          )}
        </div>
      )}

      <div className="card" style={{ marginTop: "2.5rem" }}>
        <p className="meta" style={{ margin: 0 }}>{note}</p>
      </div>
    </main>
  );
}

function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="card" style={{ background: "var(--surface)" }}>
      <p className="field-label" style={{ marginBottom: "0.5rem" }}>{label}</p>
      <p style={{ color: "var(--body)", margin: 0, whiteSpace: "pre-wrap" }}>
        {value && value.trim() ? value : "—"}
      </p>
    </div>
  );
}
