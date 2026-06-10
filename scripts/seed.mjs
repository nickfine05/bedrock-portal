// Seed two test creators (with logins) and a spread of deals across statuses.
//
//   node scripts/seed.mjs
//
// Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local.
// Idempotent-ish: if a creator email already exists it is reused, and that
// creator's deals are wiped and re-inserted so reruns stay clean.

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

// --- minimal .env.local loader (no dotenv dependency) ----------------------
try {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  for (const line of env.split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {
  console.error("Could not read .env.local — copy .env.local.example first.");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const CREATORS = [
  { name: "Maya Okafor", email: "maya@example.com", password: "bedrock-maya-001", niche: "Fitness", monthly_fee: 100 },
  { name: "Leo Tran", email: "leo@example.com", password: "bedrock-leo-002", niche: "Tech reviews", monthly_fee: 150 },
];

async function findUserByEmail(email) {
  // listUsers is paginated; one page covers a seed-sized project.
  const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  return data?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

async function upsertCreator(c) {
  let user = await findUserByEmail(c.email);
  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email: c.email,
      password: c.password,
      email_confirm: true,
    });
    if (error) throw error;
    user = data.user;
  }

  const { data: existing } = await admin
    .from("creators")
    .select("id")
    .eq("email", c.email)
    .maybeSingle();

  if (existing) {
    await admin.from("creators").update({ name: c.name, niche: c.niche, monthly_fee: c.monthly_fee, user_id: user.id }).eq("id", existing.id);
    return existing.id;
  }

  const { data, error } = await admin
    .from("creators")
    .insert({ user_id: user.id, name: c.name, email: c.email, niche: c.niche, monthly_fee: c.monthly_fee })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

function dealsFor(creatorId, brandPrefix) {
  return [
    { creator_id: creatorId, brand_name: `${brandPrefix} — Atlas Hydration`, retainer_amount: 2000, platform_cut_pct: 40, deliverables: "4 reels / month, 1 dedicated story", term_length: "3 months", status: "pending" },
    { creator_id: creatorId, brand_name: `${brandPrefix} — Northwind Apparel`, retainer_amount: 3500, platform_cut_pct: 35, deliverables: "2 YouTube integrations", term_length: "6 months", status: "negotiating", creator_counter_amount: 4200, creator_counter_notes: "Scope is heavier than a standard integration — proposing 4.2k." },
    { creator_id: creatorId, brand_name: `${brandPrefix} — Vela Skincare`, retainer_amount: 1500, platform_cut_pct: 40, deliverables: "3 stories / month", term_length: "2 months", status: "accepted" },
    { creator_id: creatorId, brand_name: `${brandPrefix} — Forge Supplements`, retainer_amount: 5000, platform_cut_pct: 40, deliverables: "Monthly dedicated video + 2 reels", term_length: "12 months", status: "confirmed" },
  ];
}

async function run() {
  for (const [i, c] of CREATORS.entries()) {
    const id = await upsertCreator(c);
    await admin.from("deals").delete().eq("creator_id", id);
    const { error } = await admin.from("deals").insert(dealsFor(id, i === 0 ? "Q3" : "Q3"));
    if (error) throw error;
    console.log(`Seeded ${c.name} <${c.email}>  pw: ${c.password}`);
  }
  console.log("\nDone. Log in as a creator above, or as your ADMIN_EMAIL.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
