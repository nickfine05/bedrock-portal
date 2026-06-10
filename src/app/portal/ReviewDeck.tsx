"use client";

import { useRef, useState } from "react";
import { respondToDeal, type DealAction } from "./actions";
import { fmtUSD } from "@/lib/money";

export type DeckDeal = {
  id: string;
  brand_name: string;
  retainer_amount: number;
  platform_cut_pct: number;
  take: number;
  deliverables: string | null;
  term_length: string | null;
};

// Past this horizontal travel a release commits the swipe.
const THRESHOLD = 110;
// Duration of the card exit (must match the transition below).
const EXIT_MS = 220;

type Exit = "left" | "right" | "up" | null;

export default function ReviewDeck({ deals }: { deals: DeckDeal[] }) {
  const [index, setIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exit, setExit] = useState<Exit>(null);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"idle" | "negotiate">("idle");
  const [counterAmount, setCounterAmount] = useState("");
  const [counterNotes, setCounterNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const startX = useRef(0);

  const current = deals[index];
  const remaining = deals.length - index;

  if (!current) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "2.75rem 1.5rem" }}>
        <p className="serif" style={{ fontSize: "1.6rem", color: "var(--head)", margin: "0 0 0.5rem" }}>
          You&rsquo;re all caught up 🎉
        </p>
        <p className="meta" style={{ margin: 0 }}>
          Nothing to review right now — we&rsquo;ll let you know when a new deal lands.
        </p>
      </div>
    );
  }

  const locked = busy || exit !== null;

  // --- the commit path, shared by swipe and buttons -----------------------
  async function commit(action: DealAction, direction: Exit) {
    if (locked) return;
    setError(null);
    setExit(direction);
    setMode("idle");

    // Animate the card out first, then write (then advance).
    await wait(EXIT_MS);
    setBusy(true);

    const res = await respondToDeal({
      id: current.id,
      action,
      counterAmount: action === "negotiate" ? Number(counterAmount) : undefined,
      counterNotes: action === "negotiate" ? counterNotes : undefined,
    });

    setBusy(false);

    if (!res.ok) {
      // Restore the card in place and surface the error.
      setError(res.error);
      setExit(null);
      setDragX(0);
      return;
    }

    // Advance to the next card.
    setIndex((i) => i + 1);
    setExit(null);
    setDragX(0);
    setCounterAmount("");
    setCounterNotes("");
  }

  function onNegotiateSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(counterAmount);
    if (!counterAmount || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter a counter amount.");
      return;
    }
    commit("negotiate", "up");
  }

  // --- pointer drag -------------------------------------------------------
  function onPointerDown(e: React.PointerEvent) {
    if (locked || mode === "negotiate") return;
    startX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragging) return;
    setDragX(e.clientX - startX.current);
  }
  function onPointerUp() {
    if (!dragging) return;
    setDragging(false);
    if (dragX > THRESHOLD) commit("accept", "right");
    else if (dragX < -THRESHOLD) commit("decline", "left");
    else setDragX(0); // snap back
  }

  // --- card transform: drag + a tactile tilt, then a directional exit ------
  const rot = dragging ? dragX * 0.035 : 0;
  const transform =
    exit === "left"
      ? "translateX(-140%) rotate(-8deg)"
      : exit === "right"
      ? "translateX(140%) rotate(8deg)"
      : exit === "up"
      ? "translateY(-1.5rem)"
      : `translateX(${dragX}px) rotate(${rot}deg)`;

  const opacity = exit
    ? 0
    : dragging
    ? 1 - Math.min(Math.abs(dragX) / 600, 0.3)
    : 1;

  const transition = dragging
    ? "none"
    : `transform ${EXIT_MS}ms ease-out, opacity ${EXIT_MS}ms ease-out`;

  // Directional intent — drives the warm glow + the badge.
  const intent =
    exit === "right" || dragX > 40
      ? "accept"
      : exit === "left" || dragX < -40
      ? "decline"
      : null;

  return (
    <div>
      <p className="meta" style={{ margin: "0 0 1rem", color: "var(--tertiary)" }}>
        Deal {index + 1} of {deals.length} · {remaining} left to review
      </p>

      <div className="review-deck">
        <div
          className="card swipe-card"
          data-intent={intent ?? undefined}
          style={{ transform, opacity, transition, position: "relative", zIndex: 1 }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            <div>
              <p className="eyebrow" style={{ margin: "0 0 0.3rem" }}>Brand</p>
              <h2 style={{ margin: 0 }}>{current.brand_name}</h2>
            </div>
            <span
              className={
                intent === "decline" ? "swipe-badge swipe-badge--decline" : "swipe-badge swipe-badge--accept"
              }
              style={{ opacity: intent ? 1 : 0, transition: "opacity 120ms ease" }}
            >
              {intent === "decline" ? "Pass" : "Accept ✓"}
            </span>
          </div>

          {/* Your take — the warm hero figure, in serif sage. */}
          <p className="field-label" style={{ marginBottom: "0.3rem" }}>Your take</p>
          <p className="take-num" style={{ fontSize: "clamp(2.6rem, 11vw, 3.4rem)", margin: 0 }}>
            {fmtUSD(current.take)}
            <span style={{ fontSize: "1.1rem", color: "var(--mono)" }}> /mo</span>
          </p>
          <p className="meta" style={{ margin: "0.5rem 0 1.5rem" }}>
            {fmtUSD(current.retainer_amount)}/mo retainer · Bedrock keeps {Number(current.platform_cut_pct)}%
          </p>

          <div style={{ display: "grid", gap: "1rem" }}>
            <CardField label="Deliverables" value={current.deliverables} />
            <CardField label="Term" value={current.term_length} />
          </div>
        </div>
      </div>

      {/* Actions: visible on every device, alongside drag-to-swipe. */}
      {mode === "idle" ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.75rem" }}>
          <button
            type="button"
            className="btn btn--sage"
            style={{ flex: "1 1 8rem" }}
            disabled={locked}
            onClick={() => commit("accept", "right")}
          >
            Accept
          </button>
          <button
            type="button"
            className="btn"
            style={{ flex: "1 1 8rem" }}
            disabled={locked}
            onClick={() => setMode("negotiate")}
          >
            Negotiate
          </button>
          <button
            type="button"
            className="btn btn--danger"
            style={{ flex: "1 1 6rem" }}
            disabled={locked}
            onClick={() => commit("decline", "left")}
          >
            Pass
          </button>
        </div>
      ) : (
        <form onSubmit={onNegotiateSubmit} style={{ marginTop: "1.75rem", maxWidth: 380 }}>
          <div style={{ marginBottom: "1rem" }}>
            <label className="field-label" htmlFor="counter_amount" style={{ display: "block", marginBottom: "0.45rem" }}>
              Counter retainer (currently {fmtUSD(current.retainer_amount)})
            </label>
            <input
              id="counter_amount"
              className="input"
              type="number"
              min={0}
              step={50}
              placeholder="e.g. 2500"
              value={counterAmount}
              onChange={(e) => setCounterAmount(e.target.value)}
              required
            />
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <label className="field-label" htmlFor="counter_notes" style={{ display: "block", marginBottom: "0.45rem" }}>
              Add a note for the Bedrock team
            </label>
            <textarea
              id="counter_notes"
              className="input"
              rows={3}
              placeholder="What you'd want to make this work…"
              value={counterNotes}
              onChange={(e) => setCounterNotes(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", gap: "0.75rem" }}>
            <button type="submit" className="btn btn--sage" disabled={locked}>
              {busy ? "Sending…" : "Send counter"}
            </button>
            <button
              type="button"
              className="btn"
              disabled={locked}
              onClick={() => {
                setMode("idle");
                setError(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="meta" style={{ color: "var(--decline)", marginTop: "1rem" }}>
          {error}
        </p>
      )}
    </div>
  );
}

function CardField({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="field-label" style={{ marginBottom: "0.3rem" }}>{label}</p>
      <p style={{ color: "var(--body)", margin: 0, whiteSpace: "pre-wrap" }}>
        {value && value.trim() ? value : "—"}
      </p>
    </div>
  );
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}
