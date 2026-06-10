import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import StatusTag from "@/components/StatusTag";
import { fmtUSD, platformCut } from "@/lib/money";
import type { Creator, DealWithCreator } from "@/lib/types";

export default async function AdminOverview() {
  const admin = createAdminClient();

  const [{ data: creatorsData }, { data: confirmedData }, { data: attentionData }] =
    await Promise.all([
      admin.from("creators").select("*"),
      admin.from("deals").select("*").eq("status", "confirmed"),
      admin
        .from("deals")
        .select("*, creators(id, name, email)")
        .in("status", ["accepted", "negotiating"])
        .order("updated_at", { ascending: true }),
    ]);

  const creators = (creatorsData as Creator[]) ?? [];
  const confirmed = (confirmedData as DealWithCreator[]) ?? [];
  const attention = (attentionData as DealWithCreator[]) ?? [];

  const activeCreators = creators.filter((c) => c.status === "active").length;
  const totalActiveRetainers = confirmed.reduce(
    (s, d) => s + Number(d.retainer_amount),
    0
  );
  const totalPlatformCut = confirmed.reduce(
    (s, d) => s + platformCut(Number(d.retainer_amount), Number(d.platform_cut_pct)),
    0
  );

  return (
    <main style={{ paddingBottom: "5rem" }}>
      <section className="section-head">
        <p className="eyebrow">00 · Ledger</p>
        <div>
          <h1 style={{ margin: "0 0 0.35rem" }}>
            The <span className="identity">operating book</span>.
          </h1>
          <p className="meta">Confirmed engagements across the roster.</p>
        </div>
      </section>

      <div className="ledger" style={{ marginBottom: "3rem" }}>
        <div className="ledger-head">
          <span className="mono">Roster</span>
          <span className="mono">{activeCreators} active · {creators.length} total</span>
        </div>
        <div className="ledger-row">
          <span className="label">Total active retainers (confirmed)</span>
          <span className="value">{fmtUSD(totalActiveRetainers)}</span>
        </div>
        <div className="ledger-row">
          <span className="label">Confirmed engagements</span>
          <span className="value">{confirmed.length}</span>
        </div>
        <div className="ledger-total">
          <span className="label">Platform cut / month</span>
          <span className="value value--sage">{fmtUSD(totalPlatformCut)}</span>
        </div>
        <p className="audit">
          Figures aggregated across active engagements. Per-brand attribution
          available on request.
        </p>
      </div>

      <section>
        <div className="section-head">
          <p className="eyebrow">01 · Attention</p>
          <div style={{ width: "100%" }}>
            <h2 style={{ margin: "0 0 1rem" }}>Awaiting your confirmation.</h2>

            {attention.length === 0 ? (
              <div className="card">
                <p className="meta" style={{ margin: 0 }}>Nothing in your queue. The book is current.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "1px", background: "var(--hair)", border: "1px solid var(--hair)" }}>
                {attention.map((deal) => (
                  <Link
                    key={deal.id}
                    href={`/admin/deals/${deal.id}`}
                    className="card card--link"
                    style={{ display: "block", textDecoration: "none" }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", flexWrap: "wrap" }}>
                      <div>
                        <h3 style={{ margin: "0 0 0.3rem" }}>{deal.brand_name}</h3>
                        <p className="meta" style={{ margin: 0 }}>
                          {deal.creators?.name ?? "—"} · {fmtUSD(deal.retainer_amount)} retainer
                          {deal.status === "negotiating" && deal.creator_counter_amount != null
                            ? ` · countered ${fmtUSD(deal.creator_counter_amount)}`
                            : ""}
                        </p>
                      </div>
                      <StatusTag status={deal.status} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
