-- Partner type for the sign-up at /es/para-hoteles: 'hotel' or 'operator' (departamentos y casas en renta), the operator
-- fields, and the outreach code (?ref=). Additive and safe to run twice (IF NOT EXISTS everywhere).
-- NOT applied yet. Apply BEFORE the build that sends these columns is live: an operator sign-up is refused until the columns
-- exist (a hotel sign-up keeps working either way).
--
-- Backfill: ADD COLUMN ... NOT NULL DEFAULT 'hotel' fills every existing row with 'hotel' in the same statement.

ALTER TABLE "public"."hotel_partners"
  ADD COLUMN IF NOT EXISTS "partner_type" text NOT NULL DEFAULT 'hotel' CHECK ("partner_type" IN ('hotel', 'operator')),
  ADD COLUMN IF NOT EXISTS "units"        integer CHECK ("units" IS NULL OR "units" BETWEEN 1 AND 5000),
  ADD COLUMN IF NOT EXISTS "neighborhoods" text[],
  ADD COLUMN IF NOT EXISTS "ref_code"     text CHECK ("ref_code" IS NULL OR "ref_code" ~ '^[a-z0-9-]{2,32}$');

-- Safety net if the column existed without values (a second run, or a partial earlier run).
UPDATE "public"."hotel_partners" SET "partner_type" = 'hotel' WHERE "partner_type" IS NULL;
