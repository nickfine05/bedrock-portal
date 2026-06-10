import { createAdminClient } from "@/lib/supabase/admin";
import { fmtUSD } from "@/lib/money";
import type { Creator } from "@/lib/types";
import AddCreatorForm from "./AddCreatorForm";

// Read the roster fresh on every request — never serve a cached creator query
// (see /admin/deals/new for the same guard the deal form depends on).
export const fetchCache = "force-no-store";

export default async function CreatorsPage() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("creators")
    .select("*")
    .order("created_at", { ascending: true });
  const creators = (data as Creator[]) ?? [];

  return (
    <main style={{ paddingBottom: "5rem" }}>
      <section className="section-head">
        <p className="eyebrow">01 · Roster</p>
        <h1 style={{ margin: 0 }}>Creators.</h1>
      </section>

      {creators.length === 0 ? (
        <div className="card" style={{ marginBottom: "3rem" }}>
          <p className="meta" style={{ margin: 0 }}>No creators on the book yet.</p>
        </div>
      ) : (
        <div style={{ marginBottom: "3rem", border: "1px solid var(--hair)" }}>
          {/* header row */}
          <div className="creator-row" style={{ background: "var(--surface)", borderBottom: "1px solid var(--hair)" }}>
            <span className="mono">Name</span>
            <span className="mono">Email</span>
            <span className="mono">Niche</span>
            <span className="mono" style={{ textAlign: "right" }}>Monthly fee</span>
            <span className="mono" style={{ textAlign: "right" }}>Status</span>
          </div>
          {creators.map((c) => (
            <div
              key={c.id}
              className="creator-row"
              style={{ borderBottom: "1px solid var(--hair)" }}
            >
              <span className="serif" style={{ fontSize: "1.05rem" }}>{c.name}</span>
              <span className="meta">{c.email}</span>
              <span className="meta">{c.niche ?? "—"}</span>
              <span className="num" style={{ fontSize: "1.05rem", textAlign: "right" }}>{fmtUSD(c.monthly_fee)}</span>
              <span style={{ textAlign: "right" }}>
                <span className={`tag ${c.status === "active" ? "tag--accepted" : "tag--declined"}`}>
                  {c.status}
                </span>
              </span>
            </div>
          ))}
        </div>
      )}

      <section className="section-head">
        <p className="eyebrow">02 · Provision</p>
        <h2 style={{ margin: 0 }}>Add a creator.</h2>
      </section>
      <p className="meta" style={{ margin: "0 0 1.5rem" }}>
        Creates their login and roster entry in one step.
      </p>
      <AddCreatorForm />
    </main>
  );
}
