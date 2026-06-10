import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCreator } from "@/lib/auth";
import StatusTag from "@/components/StatusTag";
import ReviewDeck, { type DeckDeal } from "./ReviewDeck";
import { fmtUSD, creatorTake } from "@/lib/money";
import type { Deal, DealStatus } from "@/lib/types";

// The Review tab: the deck of pending deals, one card at a time. Deals the
// creator has already acted on (negotiating / accepted) and closed ones
// (declined) sit in compact lists below. Confirmed deals live on Retainers.
export default async function ReviewPage() {
  // A logged-in user with no creator row (e.g. an unprovisioned account) has no
  // portal to show — send them to /no-access rather than dereferencing null.
  const creator = await getCurrentCreator();
  if (!creator) redirect("/no-access");

  const supabase = createClient();

  const { data } = await supabase
    .from("deals")
    .select("*")
    .order("created_at", { ascending: false });

  const deals = (data as Deal[]) ?? [];

  const pending = deals.filter((d) => d.status === "pending");
  const inProgress = deals.filter(
    (d) => d.status === "negotiating" || d.status === "accepted"
  );
  const closed = deals.filter((d) => d.status === "declined");

  const deck: DeckDeal[] = pending.map((d) => ({
    id: d.id,
    brand_name: d.brand_name,
    retainer_amount: Number(d.retainer_amount),
    platform_cut_pct: Number(d.platform_cut_pct),
    take: creatorTake(Number(d.retainer_amount), Number(d.platform_cut_pct)),
    deliverables: d.deliverables,
    term_length: d.term_length,
  }));

  return (
    <main style={{ paddingBottom: "5rem" }}>
      <section className="section-head">
        <p className="eyebrow">Your deals</p>
        <h1 style={{ margin: "0 0 0.5rem" }}>
          Hey {creator.name.split(" ")[0]} — here&rsquo;s what&rsquo;s{" "}
          <span className="identity">on the table</span>.
        </h1>
        <p className="meta">
          Swipe right to accept, left to pass — or tap the buttons. Want to counter? Tap Negotiate.
        </p>
      </section>

      <div style={{ maxWidth: 540, marginBottom: "3.5rem" }}>
        <ReviewDeck deals={deck} />
      </div>

      {inProgress.length > 0 && (
        <DealList
          eyebrow="In progress"
          deals={inProgress}
          note="We&rsquo;ve sent these over — waiting to hear back from the Bedrock team."
        />
      )}

      {closed.length > 0 && (
        <DealList eyebrow="Passed" deals={closed} note="Deals you&rsquo;ve turned down." />
      )}
    </main>
  );
}

function DealList({
  eyebrow,
  deals,
  note,
}: {
  eyebrow: string;
  deals: Deal[];
  note: string;
}) {
  return (
    <section className="section-head" style={{ marginBottom: "2.5rem" }}>
      <p className="eyebrow">{eyebrow}</p>
      <div>
        <p className="meta" style={{ margin: "0 0 1rem" }}>{note}</p>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {deals.map((deal) => (
            <DealRow key={deal.id} deal={deal} />
          ))}
        </div>
      </div>
    </section>
  );
}

function DealRow({ deal }: { deal: Deal }) {
  const take = creatorTake(Number(deal.retainer_amount), Number(deal.platform_cut_pct));
  return (
    <Link
      href={`/portal/deals/${deal.id}`}
      className="card card--link"
      style={{ display: "block", textDecoration: "none" }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem" }}>
        <div>
          <h3 style={{ margin: "0 0 0.4rem" }}>{deal.brand_name}</h3>
          <p className="meta" style={{ margin: 0 }}>
            {fmtUSD(deal.retainer_amount)}/mo · Bedrock keeps {Number(deal.platform_cut_pct)}%
            {deal.term_length ? ` · ${deal.term_length}` : ""}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <StatusTag status={deal.status as DealStatus} />
          <p className="take-num" style={{ fontSize: "1.5rem", margin: "0.55rem 0 0" }}>{fmtUSD(take)}</p>
          <p className="meta" style={{ margin: 0, fontSize: "0.78rem" }}>your take</p>
        </div>
      </div>
    </Link>
  );
}
