-- Livin as a partner of the hotel event tables: one approved row per Livin guide, so its opens and taps are stored in
-- hotel_guide_events with the rest. Data only (no schema change). Safe to run twice: a row that exists is left as it is.
-- NOT applied yet. Apply BEFORE (or right after) the build that sends the events: until the rows exist the events API
-- acknowledges the calls and stores nothing.
-- Needs migration 20261202000000 (partner_type). The codes are the ones in lib/hotels/livin.ts; keep them equal.
-- partner_type 'operator' (Livin rents apartments); email_opt_out is true and the address is a placeholder, so nothing is ever sent.

INSERT INTO "public"."hotel_partners"
  ("code", "hotel_name", "zone", "contact_name", "contact_email", "status", "edition", "lang", "email_opt_out",
   "terms_accepted_at", "approved_at", "partner_type", "notes")
VALUES
  ('hxkytf7yf4', 'Livin · Condesa', 'condesa', 'Livin', 'sin-correo@livin.invalid', 'approved', 'free', 'es', true, now(), now(), 'operator', 'Guía /guia/livin_condesa (eventos del servidor)'),
  ('t9r2gxc5g5', 'Livin · Roma Norte', 'roma',  'Livin', 'sin-correo@livin.invalid', 'approved', 'free', 'es', true, now(), now(), 'operator', 'Guía /guia/livin_roma (eventos del servidor)'),
  ('796frd8dws', 'Livin · Polanco', 'polanco', 'Livin', 'sin-correo@livin.invalid', 'approved', 'free', 'es', true, now(), now(), 'operator', 'Guía /guia/livin_polanco (eventos del servidor)')
ON CONFLICT DO NOTHING;
