import { DEAL_STATUS_LABELS, type DealStatus } from "@/lib/types";

// Hairline mono status tag. Confirmed is the only filled (sage) variant.
export default function StatusTag({ status }: { status: DealStatus }) {
  return <span className={`tag tag--${status}`}>{DEAL_STATUS_LABELS[status]}</span>;
}
