// Dollar formatting + the retainer split math. The creator's take is the
// retainer minus the platform cut; the platform cut is what Bedrock keeps.

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function fmtUSD(n: number | null | undefined): string {
  return USD.format(Number(n ?? 0));
}

export function platformCut(retainer: number, cutPct: number): number {
  return Math.round((retainer * cutPct) / 100);
}

export function creatorTake(retainer: number, cutPct: number): number {
  return Math.round(retainer * (1 - cutPct / 100));
}
