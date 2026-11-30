-- hotel_guide_events: the random id of the page view an event belongs to, so events of ONE visit can be tied together
-- ("3 of 7 visits tapped a place"). NOT applied yet.
-- Additive only: one nullable column, no default, no backfill, no change to any existing constraint or index.
-- Safe to apply BEFORE the code is live (the live code never names it). The code works with or without it: if the column is
-- missing the event is still stored, just without the id.
-- The id is 24 random hex characters made in the browser for ONE page view and kept in memory only. It identifies no guest:
-- no cookie, no storage, nothing derived from the device, IP or user agent; a reload or a return visit gets a new one.

ALTER TABLE "public"."hotel_guide_events"
  ADD COLUMN IF NOT EXISTS "visit_id" text CHECK ("visit_id" IS NULL OR "visit_id" ~ '^[0-9a-f]{24}$');
