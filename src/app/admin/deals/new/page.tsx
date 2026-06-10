import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Creator } from "@/lib/types";
import { createDeal } from "./actions";

// Always read creators fresh. force-dynamic (inherited from the admin layout)
// renders per-request, but a fetch that opted into a long revalidate can still
// be served from the Data Cache. force-no-store overrides any per-fetch cache
// option so the creator list always reflects the live roster.
export const fetchCache = "force-no-store";

export default async function NewDealPage() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("creators")
    .select("*")
    .eq("status", "active")
    .order("name", { ascending: true });
  const creators = (data as Creator[]) ?? [];

  return (
    <main style={{ paddingBottom: "5rem", maxWidth: 680 }}>
      <section className="section-head">
        <p className="eyebrow">New deal</p>
        <h1 style={{ margin: 0 }}>Draft an engagement.</h1>
      </section>

      {creators.length === 0 ? (
        <div className="card">
          <p className="meta" style={{ margin: 0 }}>
            No active creators. <Link href="/admin/creators" className="cta" style={{ display: "inline" }}>Add one first.</Link>
          </p>
        </div>
      ) : (
        <form action={createDeal}>
          <div style={{ marginBottom: "1rem" }}>
            <label className="field-label" htmlFor="creator_id">Creator</label>
            <select id="creator_id" name="creator_id" className="input" required defaultValue="">
              <option value="" disabled>Select creator…</option>
              {creators.map((c) => (
                <option key={c.id} value={c.id}>{c.name} — {c.email}</option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <div>
              <label className="field-label" htmlFor="brand_name">Brand</label>
              <input id="brand_name" name="brand_name" className="input" required />
            </div>
            <div>
              <label className="field-label" htmlFor="term_length">Term length</label>
              <input id="term_length" name="term_length" className="input" placeholder="e.g. 3 months" />
            </div>
            <div>
              <label className="field-label" htmlFor="retainer_amount">Retainer ($)</label>
              <input id="retainer_amount" name="retainer_amount" type="number" min={0} step={50} className="input" required placeholder="2000" />
            </div>
            <div>
              <label className="field-label" htmlFor="platform_cut_pct">Platform cut (%)</label>
              <input id="platform_cut_pct" name="platform_cut_pct" type="number" min={0} max={100} step={1} className="input" defaultValue={40} />
            </div>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label className="field-label" htmlFor="deliverables">Deliverables</label>
            <textarea id="deliverables" name="deliverables" className="input" rows={3} placeholder="e.g. 4 reels / month, 1 dedicated story…" />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label className="field-label" htmlFor="admin_notes">Internal notes (creator can't see)</label>
            <textarea id="admin_notes" name="admin_notes" className="input" rows={2} />
          </div>

          <button type="submit" className="btn btn--sage">Create deal — set pending</button>
        </form>
      )}
    </main>
  );
}
