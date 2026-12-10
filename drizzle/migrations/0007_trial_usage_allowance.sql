CREATE TABLE public.trial_usage (
  visitor_key text NOT NULL,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (visitor_key, day)
);
CREATE INDEX trial_usage_day_idx ON public.trial_usage (day);
GRANT ALL ON public.trial_usage TO service_role;
ALTER TABLE public.trial_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No client access to trial usage" ON public.trial_usage FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE OR REPLACE FUNCTION public.consume_trial(p_key text, p_limit integer, p_site_limit integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  today date := (now() AT TIME ZONE 'utc')::date;
  site_total bigint;
  new_count integer;
BEGIN
  SELECT COALESCE(sum(count), 0) INTO site_total FROM public.trial_usage WHERE day = today;
  IF site_total >= p_site_limit THEN
    RETURN false;
  END IF;
  INSERT INTO public.trial_usage (visitor_key, day, count)
  VALUES (p_key, today, 1)
  ON CONFLICT (visitor_key, day)
  DO UPDATE SET count = public.trial_usage.count + 1
  WHERE public.trial_usage.count < p_limit
  RETURNING count INTO new_count;
  RETURN new_count IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_trial(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_trial(text, integer, integer) TO service_role;