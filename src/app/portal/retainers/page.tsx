import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCreator } from "@/lib/auth";
import { fmtUSD, creatorTake } from "@/lib/money";
import type { Deal } from "@/lib/types";

// Format a stored timestamp as a friendly "Mar 4, 2026".
function lockedInDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

// The creator's locked-in deals = status `confirmed`. A warm card list — the
// deals that are actually paying out. RLS scopes the query to this creator.
export default async function RetainersPage() {
  const creator = await getCurrentCreator();
  if (!creator) redirect("/no-access");

  const supabase = createClient();
  const { data } = await supabase
    .from("deals")
    .select("*")
    .eq("status", "confirmed")
    .order("updated_at", { ascending: false });

  const retainers = (data as Deal[]) ?? [];

  return (
    <main style={{ paddingBottom: "5rem", maxWidth: 640 }}>
      <section className="section-head">
        <p className="eyebrow">Retainers</p>
        <h1 style={{ margin: "0 0 0.5rem" }}>Your locked-in deals.</h1>
        <p className="meta">The deals you&rsquo;re confirmed on — these are the ones paying out.</p>
      </section>

      {retainers.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "2.75rem 1.5rem" }}>
          <p className="serif" style={{ fontSize: "1.5rem", color: "var(--head)", margin: "0 0 0.5rem" }}>
            No active retainers yet
          </p>
          <p className="meta" style={{ margin: 0 }}>
            Accepted deals show up here once they&rsquo;re confirmed.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {retainers.map((deal) => {
            const retainer = Number(deal.retainer_amount);
            const cutPct = Number(deal.platform_cut_pct);
            const take = creatorTake(retainer, cutPct);
            return (
              <Link
                key={deal.id}
                href={`/portal/deals/${deal.id}`}
                className="card card--link"
                style={{ display: "block", textDecoration: "none" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "1.25rem" }}>
                  <div>
                    <h3 style={{ margin: "0 0 0.3rem" }}>{deal.brand_name}</h3>
                    <p className="meta" style={{ margin: 0 }}>
                      {fmtUSD(retainer)}/mo retainer · Bedrock keeps {cutPct}%
                    </p>
                  </div>
                  <span className="tag tag--confirmed">Confirmed</span>
                </div>

                <p className="field-label" style={{ marginBottom: "0.3rem" }}>Your take</p>
                <p className="take-num" style={{ fontSize: "2.4rem", margin: 0 }}>
                  {fmtUSD(take)}
                  <span style={{ fontSize: "1rem", color: "var(--mono)" }}> /mo</span>
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", marginTop: "1.25rem" }}>
                  <span className="chip">{deal.term_length ?? "Term TBD"}</span>
                  <span className="chip">Locked in {lockedInDate(deal.updated_at)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
