-- Daily abuse cap for trip generation (20/day per account, 5/day per anonymous visitor).
-- One counter row per (day, subject). A subject is "u:<user id>", "c:<random anonymous cookie id>" or
-- "ip:<salted, day-rotating HMAC of the IP>": the raw IP is never stored. Only the service role can touch it.

CREATE TABLE IF NOT EXISTS public.generation_usage (
  day     date    NOT NULL,
  subject text    NOT NULL,
  count   integer NOT NULL DEFAULT 0,
  PRIMARY KEY (day, subject)
);

ALTER TABLE public.generation_usage ENABLE ROW LEVEL SECURITY;   -- no policies: anon / authenticated can read nothing
REVOKE ALL ON TABLE public.generation_usage FROM anon, authenticated;

-- Atomically takes one slot for today (Mexico City day). Returns the new count, or -1 when the subject is at its limit.
CREATE OR REPLACE FUNCTION public.consume_generation_slot(p_subject text, p_limit integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  d date := (now() AT TIME ZONE 'America/Mexico_City')::date;
  n integer;
BEGIN
  INSERT INTO public.generation_usage AS g (day, subject, count)
  VALUES (d, p_subject, 1)
  ON CONFLICT (day, subject) DO UPDATE SET count = g.count + 1
  WHERE g.count < p_limit
  RETURNING g.count INTO n;

  -- Housekeeping, about once in a hundred calls: counters older than a week are of no use.
  IF random() < 0.01 THEN
    DELETE FROM public.generation_usage WHERE day < d - 7;
  END IF;

  RETURN COALESCE(n, -1);
END;
$$;

REVOKE ALL ON FUNCTION public.consume_generation_slot(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_generation_slot(text, integer) TO service_role;
