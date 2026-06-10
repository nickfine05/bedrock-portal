import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCreator } from "@/lib/auth";
import { fmtUSD, creatorTake } from "@/lib/money";
import type { Deal } from "@/lib/types";

// The creator's money view, made approachable. Every figure here is the
// creator's TAKE (retainer net of Bedrock's cut), summed across confirmed
// deals only — the same per-deal math the Review and Retainers screens use.
export default async function FinancialsPage() {
  const creator = await getCurrentCreator();
  if (!creator) redirect("/no-access");

  const supabase = createClient();
  const { data } = await supabase
    .from("deals")
    .select("*")
    .eq("status", "confirmed")
    .order("updated_at", { ascending: false });

  const confirmed = (data as Deal[]) ?? [];

  // Per-deal take, then roll up to a per-brand breakdown that sums to the total.
  const byBrand = new Map<string, number>();
  let monthly = 0;
  for (const d of confirmed) {
    const take = creatorTake(Number(d.retainer_amount), Number(d.platform_cut_pct));
    monthly += take;
    byBrand.set(d.brand_name, (byBrand.get(d.brand_name) ?? 0) + take);
  }
  const breakdown = Array.from(byBrand.entries()).sort((a, b) => b[1] - a[1]);

  const count = confirmed.length;
  const avg = count ? Math.round(monthly / count) : 0;

  return (
    <main style={{ paddingBottom: "5rem", maxWidth: 640 }}>
      <section className="section-head">
        <p className="eyebrow">Financials</p>
        <h1 style={{ margin: "0 0 0.5rem" }}>What you&rsquo;re earning.</h1>
      </section>

      {count === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "2.75rem 1.5rem" }}>
          <p className="serif" style={{ fontSize: "1.5rem", color: "var(--head)", margin: "0 0 0.5rem" }}>
            Nothing locked in yet
          </p>
          <p className="meta" style={{ margin: 0 }}>
            Once a deal is confirmed, your monthly earnings show up here.
          </p>
        </div>
      ) : (
        <>
          {/* Hero — what lands with you each month */}
          <div className="card" style={{ marginBottom: "1rem" }}>
            <p className="field-label" style={{ marginBottom: "0.4rem" }}>What you earn each month</p>
            <p className="hero-num" style={{ margin: "0 0 0.6rem" }}>{fmtUSD(monthly)}</p>
            <p className="meta" style={{ margin: 0 }}>
              This is <strong style={{ color: "var(--body)" }}>your take</strong> — what lands with you after
              Bedrock&rsquo;s cut, across {count} {count === 1 ? "retainer" : "retainers"}. Not the gross retainer.
            </p>
          </div>

          {/* Quick stats */}
          <div className="stat-grid" style={{ marginBottom: "2.5rem" }}>
            <div className="stat-tile">
              <p className="num">{count}</p>
              <p className="meta" style={{ margin: "0.2rem 0 0" }}>Active {count === 1 ? "retainer" : "retainers"}</p>
            </div>
            <div className="stat-tile">
              <p className="num">{fmtUSD(avg)}</p>
              <p className="meta" style={{ margin: "0.2rem 0 0" }}>Average per deal</p>
            </div>
          </div>

          {/* Per-brand breakdown — adds up to the monthly total */}
          <p className="eyebrow" style={{ marginBottom: "0.4rem" }}>Where it comes from</p>
          <p className="meta" style={{ margin: "0 0 1rem" }}>Your take from each brand.</p>
          <div className="card">
            {breakdown.map(([brand, take]) => (
              <div className="breakdown-row" key={brand}>
                <span style={{ color: "var(--body)" }}>{brand}</span>
                <span className="take-num" style={{ fontSize: "1.35rem" }}>{fmtUSD(take)}</span>
              </div>
            ))}
            <div className="breakdown-row" style={{ borderTop: "1px solid var(--head)", marginTop: "0.25rem", paddingTop: "1rem" }}>
              <span className="field-label" style={{ margin: 0 }}>Your monthly total</span>
              <span className="take-num" style={{ fontSize: "1.6rem" }}>{fmtUSD(monthly)}</span>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
