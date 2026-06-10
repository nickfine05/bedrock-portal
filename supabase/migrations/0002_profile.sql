-- ============================================================================
-- Bedrock Commerce — Creator Deal Portal
-- Migration 0002: creator profile fields + column-locked self-update
-- ============================================================================
-- Adds creator-editable profile fields and a narrow self-update path. The
-- security posture from 0001 is preserved: a creator may now UPDATE their own
-- creators row, but column-level GRANTs pin writes to profile fields ONLY.
-- monthly_fee, status, email, and user_id stay admin-only (service role).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Profile columns
-- ---------------------------------------------------------------------------
alter table creators
  add column instagram_url   text,
  add column tiktok_url      text,
  add column youtube_url     text,
  add column monthly_gmv     numeric,
  add column follower_count  numeric,
  add column bio             text;

-- ---------------------------------------------------------------------------
-- Self-update policy (pins WHICH rows)
-- ---------------------------------------------------------------------------
-- A creator may update only their own row. Column-level GRANTs below pin WHICH
-- columns. WITH CHECK keeps the row owned by the same user after the update.
create policy "creator updates own profile"
  on creators
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Column-level privileges (pins WHICH columns)
-- ---------------------------------------------------------------------------
-- Grant UPDATE on profile fields only. Deliberately excludes monthly_fee,
-- status, email, user_id, id, name, created_at — those remain admin-controlled
-- via the service role. Even a forged request can't reach them.
grant update (niche, instagram_url, tiktok_url, youtube_url, monthly_gmv, follower_count, bio)
  on table creators to authenticated;
