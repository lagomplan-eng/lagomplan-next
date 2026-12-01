-- outreach_opens: one row per page load of a plain zone guide opened from an outreach link (/guia/cdmx/{zone}?ref=<code>).
-- NOT applied yet. Additive only: one new table, nothing existing is touched. Safe to apply BEFORE the code is live; without the
-- table the page still loads and the open is simply not stored.
-- Stores the code (a business, never a person), the zone, the page language, a device:browser bucket (as guide_visits does) and the
-- time. No IP, no cookie, no id. Service-role only: RLS on, deliberately no policies. Codes starting with test- are filtered in the admin.

CREATE TABLE IF NOT EXISTS "public"."outreach_opens" (
  "id"         bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "code"       text        NOT NULL CHECK ("code" ~ '^[a-z0-9-]{2,32}$'),
  "zone"       text        NOT NULL CHECK ("zone" IN ('condesa', 'roma', 'polanco')),
  "lang"       text        NOT NULL CHECK ("lang" IN ('es', 'en')),
  "ua_summary" text        NOT NULL DEFAULT 'unknown:other' CHECK ("ua_summary" ~ '^(mobile|tablet|desktop|bot|unknown):(chrome|safari|firefox|edge|samsung|other)$'),
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "outreach_opens_code_idx" ON "public"."outreach_opens" ("code", "created_at" DESC);

ALTER TABLE "public"."outreach_opens" ENABLE ROW LEVEL SECURITY;
