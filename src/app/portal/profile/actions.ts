"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCreator } from "@/lib/auth";
import { CREATOR_PROFILE_FIELDS } from "@/lib/types";

export type ProfileInput = Partial<Record<(typeof CREATOR_PROFILE_FIELDS)[number], string>>;
export type ProfileResult = { ok: true } | { ok: false; error: string };

// Fields whose submitted value must look like a URL (or be blank).
const URL_FIELDS = new Set(["instagram_url", "tiktok_url", "youtube_url"]);
// Fields that must be a non-negative number (or be blank).
const NUM_FIELDS = new Set(["monthly_gmv", "follower_count"]);

const LABELS: Record<string, string> = {
  niche: "niche",
  instagram_url: "Instagram link",
  tiktok_url: "TikTok link",
  youtube_url: "YouTube link",
  monthly_gmv: "Monthly GMV",
  follower_count: "Follower count",
  bio: "bio",
};

function looksLikeUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

// The creator's self-update. The DB already pins this hard: the self-update
// policy restricts WHICH row (own), and the column GRANT in migration 0002
// restricts WHICH columns (the seven profile fields). This action mirrors that
// at the app layer — it builds the patch ONLY by walking CREATOR_PROFILE_FIELDS,
// so anything else in `input` (monthly_fee, status, email, …) is simply never
// read. Defense in depth, not the only defense.
export async function updateProfile(input: ProfileInput): Promise<ProfileResult> {
  const creator = await getCurrentCreator();
  if (!creator) return { ok: false, error: "We couldn't find your profile." };

  const patch: Record<string, string | number | null> = {};

  for (const field of CREATOR_PROFILE_FIELDS) {
    const raw = input[field];
    const value = typeof raw === "string" ? raw.trim() : "";

    if (URL_FIELDS.has(field)) {
      if (value && !looksLikeUrl(value)) {
        return { ok: false, error: `Your ${LABELS[field]} doesn't look like a valid URL — include https://, or leave it blank.` };
      }
      patch[field] = value || null;
    } else if (NUM_FIELDS.has(field)) {
      if (value === "") {
        patch[field] = null;
      } else {
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0) {
          return { ok: false, error: `${LABELS[field]} should be a number that's zero or more.` };
        }
        patch[field] = n;
      }
    } else {
      // niche, bio — free text
      patch[field] = value || null;
    }
  }

  const supabase = createClient();
  // RLS still enforces ownership; the id filter keeps the write to this one row.
  const { error } = await supabase.from("creators").update(patch).eq("id", creator.id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/portal/profile");
  return { ok: true };
}
