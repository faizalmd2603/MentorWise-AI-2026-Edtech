-- 1. Two-step sign-in: a role held by someone who has set up an authenticator
--    only counts once this session has passed the code step.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT (auth.uid() IS NULL OR _user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _user_id AND role = _role
    )
    AND NOT EXISTS (
      SELECT 1 FROM auth.users u
      WHERE u.id = _user_id
        AND u.banned_until IS NOT NULL
        AND u.banned_until > now()
    )
    AND (
      auth.uid() IS NULL
      OR _role::text = 'member'
      OR coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
      OR NOT EXISTS (
        SELECT 1 FROM auth.mfa_factors f
        WHERE f.user_id = _user_id AND f.status::text = 'verified'
      )
    )
$function$;

CREATE OR REPLACE FUNCTION public.mfa_ok()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    OR NOT EXISTS (
      SELECT 1 FROM auth.mfa_factors f
      WHERE f.user_id = auth.uid() AND f.status::text = 'verified'
    )
$function$;
REVOKE ALL ON FUNCTION public.mfa_ok() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mfa_ok() TO authenticated, service_role;

CREATE POLICY "Two-step sign-in must be completed" ON public.chat_threads
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_ok())) WITH CHECK ((SELECT public.mfa_ok()));
CREATE POLICY "Two-step sign-in must be completed" ON public.chat_messages
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_ok())) WITH CHECK ((SELECT public.mfa_ok()));
CREATE POLICY "Two-step sign-in must be completed" ON public.resume_drafts
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_ok())) WITH CHECK ((SELECT public.mfa_ok()));
CREATE POLICY "Two-step sign-in must be completed" ON public.profiles
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.mfa_ok())) WITH CHECK ((SELECT public.mfa_ok()));

-- 2. Team role: announcements, reports and live events; never accounts or roles.
ALTER POLICY "Only admins can insert announcements" ON public.announcements
  WITH CHECK ((public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team')) AND auth.uid() = author_id);
ALTER POLICY "Only admins can update announcements" ON public.announcements
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team'));
ALTER POLICY "Only admins can delete announcements" ON public.announcements
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team'));

ALTER POLICY "Admins can insert events" ON public.live_events
  WITH CHECK ((public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team')) AND auth.uid() = host_id);
ALTER POLICY "Admins can update events" ON public.live_events
  USING (public.has_role(auth.uid(), 'admin') OR (public.has_role(auth.uid(), 'team') AND auth.uid() = host_id))
  WITH CHECK (public.has_role(auth.uid(), 'admin') OR (public.has_role(auth.uid(), 'team') AND auth.uid() = host_id));
ALTER POLICY "Admins can delete events" ON public.live_events
  USING (public.has_role(auth.uid(), 'admin') OR (public.has_role(auth.uid(), 'team') AND auth.uid() = host_id));

ALTER POLICY "event_messages_delete_own_or_admin" ON public.event_messages
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team'));

ALTER POLICY "Users can see their own filed reports" ON public.user_reports
  USING (auth.uid() = reporter_id OR public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team'));
ALTER POLICY "Admins can update reports" ON public.user_reports
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team'));

ALTER POLICY "Admins can upload announcement images" ON storage.objects
  WITH CHECK (bucket_id = 'announcement-images' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team')));
ALTER POLICY "Admins can read announcement images" ON storage.objects
  USING (bucket_id = 'announcement-images' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team')));
ALTER POLICY "Admins can delete announcement images" ON storage.objects
  USING (bucket_id = 'announcement-images' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'team')));

-- 3. Security log (server only).
CREATE TABLE public.security_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL,
  severity text NOT NULL DEFAULT 'info',
  actor_id uuid,
  actor_email text,
  ip_hash text,
  detail jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX security_events_created_idx ON public.security_events (created_at DESC);
CREATE INDEX security_events_kind_created_idx ON public.security_events (kind, created_at DESC);
CREATE INDEX security_events_source_idx ON public.security_events (ip_hash, kind, created_at DESC);
GRANT ALL ON public.security_events TO service_role;
ALTER TABLE public.security_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No client access to security events" ON public.security_events
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE TABLE public.security_alerts (
  kind text PRIMARY KEY,
  last_sent_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.security_alerts TO service_role;
ALTER TABLE public.security_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No client access to security alerts" ON public.security_alerts
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

CREATE TABLE public.rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL DEFAULT now(),
  count integer NOT NULL DEFAULT 0
);
CREATE INDEX rate_limits_window_idx ON public.rate_limits (window_start);
GRANT ALL ON public.rate_limits TO service_role;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No client access to rate limits" ON public.rate_limits
  FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

-- Counts one use of a key. False when the window's allowance is used up.
CREATE OR REPLACE FUNCTION public.consume_rate(p_key text, p_limit integer, p_window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  cutoff timestamptz := now() - make_interval(secs => p_window_seconds);
  n integer;
BEGIN
  IF random() < 0.01 THEN
    DELETE FROM public.rate_limits WHERE window_start < now() - interval '2 days';
  END IF;
  INSERT INTO public.rate_limits AS r (key, window_start, count)
  VALUES (p_key, now(), 1)
  ON CONFLICT (key) DO UPDATE SET
    count = CASE WHEN r.window_start < cutoff THEN 1 ELSE r.count + 1 END,
    window_start = CASE WHEN r.window_start < cutoff THEN now() ELSE r.window_start END
  WHERE r.window_start < cutoff OR r.count < p_limit
  RETURNING r.count INTO n;
  RETURN n IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_rate(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate(text, integer, integer) TO service_role;

-- Records one event. Returns how many of that kind happened in the last 15
-- minutes, or -1 when one source has already filled its share of the log.
CREATE OR REPLACE FUNCTION public.log_security_event(
  p_kind text, p_severity text, p_actor uuid, p_email text, p_ip_hash text, p_detail jsonb, p_cap integer
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  same_source integer;
  recent integer;
BEGIN
  IF p_ip_hash IS NOT NULL THEN
    SELECT count(*) INTO same_source FROM public.security_events
    WHERE ip_hash = p_ip_hash AND kind = p_kind AND created_at > now() - interval '10 minutes';
    IF same_source >= p_cap THEN
      RETURN -1;
    END IF;
  END IF;
  IF random() < 0.01 THEN
    DELETE FROM public.security_events WHERE created_at < now() - interval '90 days';
  END IF;
  INSERT INTO public.security_events (kind, severity, actor_id, actor_email, ip_hash, detail)
  VALUES (p_kind, p_severity, p_actor, p_email, p_ip_hash, coalesce(p_detail, '{}'::jsonb));
  SELECT count(*) INTO recent FROM public.security_events
  WHERE kind = p_kind AND created_at > now() - interval '15 minutes';
  RETURN recent;
END;
$$;
REVOKE ALL ON FUNCTION public.log_security_event(text, text, uuid, text, text, jsonb, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.log_security_event(text, text, uuid, text, text, jsonb, integer) TO service_role;

-- True at most once per cool-down for each kind of alert.
CREATE OR REPLACE FUNCTION public.claim_security_alert(p_kind text, p_cooldown_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  claimed text;
BEGIN
  INSERT INTO public.security_alerts AS a (kind, last_sent_at)
  VALUES (p_kind, now())
  ON CONFLICT (kind) DO UPDATE SET last_sent_at = now()
  WHERE a.last_sent_at < now() - make_interval(secs => p_cooldown_seconds)
  RETURNING a.kind INTO claimed;
  RETURN claimed IS NOT NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.claim_security_alert(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_security_alert(text, integer) TO service_role;

-- Totals for the admin security screen.
CREATE OR REPLACE FUNCTION public.security_overview(p_hours integer)
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'by_kind', coalesce((
      SELECT jsonb_object_agg(kind, n) FROM (
        SELECT kind, count(*) AS n FROM public.security_events
        WHERE created_at > now() - make_interval(hours => p_hours) GROUP BY kind
      ) k), '{}'::jsonb),
    'hourly', coalesce((
      SELECT jsonb_agg(jsonb_build_object('hour', h, 'count', n) ORDER BY h) FROM (
        SELECT date_trunc('hour', created_at) AS h, count(*) AS n FROM public.security_events
        WHERE created_at > now() - interval '24 hours' AND severity <> 'info' GROUP BY 1
      ) t), '[]'::jsonb)
  )
$$;
REVOKE ALL ON FUNCTION public.security_overview(integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.security_overview(integer) TO service_role;

-- Every admin or team role change is recorded, whichever path made it.
CREATE OR REPLACE FUNCTION public.log_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  r record;
BEGIN
  IF TG_OP = 'DELETE' THEN r := OLD; ELSE r := NEW; END IF;
  IF r.role::text IN ('admin', 'team') THEN
    BEGIN
      INSERT INTO public.security_events (kind, severity, actor_id, detail)
      VALUES ('role_changed', 'high', auth.uid(),
        jsonb_build_object('user_id', r.user_id, 'role', r.role::text, 'action', lower(TG_OP)));
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.log_role_change() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER user_roles_log_change
  AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.log_role_change();