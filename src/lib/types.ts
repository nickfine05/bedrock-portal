export type DealStatus =
  | "pending"
  | "negotiating"
  | "accepted"
  | "declined"
  | "confirmed";

export type CreatorStatus = "active" | "paused";

export type Creator = {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  niche: string | null;
  monthly_fee: number | null;
  status: CreatorStatus;
  created_at: string;
  // Profile fields (migration 0002) — creator-editable via the self-update policy.
  instagram_url: string | null;
  tiktok_url: string | null;
  youtube_url: string | null;
  monthly_gmv: number | null;
  follower_count: number | null;
  bio: string | null;
};

// The exact set of columns a creator may write to their own row. Mirrors the
// column GRANT in migration 0002 — the server action passes ONLY these.
export const CREATOR_PROFILE_FIELDS = [
  "niche",
  "instagram_url",
  "tiktok_url",
  "youtube_url",
  "monthly_gmv",
  "follower_count",
  "bio",
] as const;

export type Deal = {
  id: string;
  creator_id: string;
  brand_name: string;
  retainer_amount: number;
  platform_cut_pct: number;
  deliverables: string | null;
  term_length: string | null;
  status: DealStatus;
  creator_counter_amount: number | null;
  creator_counter_notes: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
};

// Deal joined with its creator (admin views).
export type DealWithCreator = Deal & { creators: Pick<Creator, "id" | "name" | "email"> | null };

export const DEAL_STATUS_LABELS: Record<DealStatus, string> = {
  pending: "Pending",
  negotiating: "Negotiating",
  accepted: "Accepted",
  declined: "Declined",
  confirmed: "Confirmed",
};
