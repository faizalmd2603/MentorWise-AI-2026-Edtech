-- 1. Suspended accounts lose access to their rows immediately.
CREATE OR REPLACE FUNCTION public.account_active()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM auth.users u
    WHERE u.id = auth.uid()
      AND u.banned_until IS NOT NULL
      AND u.banned_until > now()
  )
$$;

REVOKE EXECUTE ON FUNCTION public.account_active() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.account_active() TO authenticated, service_role;

CREATE POLICY "Suspended accounts have no access" ON public.chat_threads
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.account_active())) WITH CHECK ((SELECT public.account_active()));
CREATE POLICY "Suspended accounts have no access" ON public.chat_messages
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.account_active())) WITH CHECK ((SELECT public.account_active()));
CREATE POLICY "Suspended accounts have no access" ON public.resume_drafts
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.account_active())) WITH CHECK ((SELECT public.account_active()));
CREATE POLICY "Suspended accounts have no access" ON public.profiles
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.account_active())) WITH CHECK ((SELECT public.account_active()));
CREATE POLICY "Suspended accounts have no access" ON public.user_reports
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.account_active())) WITH CHECK ((SELECT public.account_active()));
CREATE POLICY "Suspended accounts have no access" ON public.event_messages
  AS RESTRICTIVE FOR ALL TO authenticated
  USING ((SELECT public.account_active())) WITH CHECK ((SELECT public.account_active()));

-- 2. Message times are set by the database, never by the sender.
CREATE OR REPLACE FUNCTION public.pin_message_time()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.created_at := clock_timestamp();
  ELSE
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER chat_messages_pin_time
  BEFORE INSERT OR UPDATE ON public.chat_messages
  FOR EACH ROW EXECUTE FUNCTION public.pin_message_time();
CREATE TRIGGER event_messages_pin_time
  BEFORE INSERT OR UPDATE ON public.event_messages
  FOR EACH ROW EXECUTE FUNCTION public.pin_message_time();

-- An event message can only have its text edited, not be moved or re-attributed.
REVOKE UPDATE ON public.event_messages FROM anon, authenticated;
GRANT UPDATE (content) ON public.event_messages TO authenticated;

-- 3. Meeting links are handed out only by the app (host, or attendees while live).
REVOKE SELECT (meeting_url) ON public.live_events FROM anon, authenticated;

-- 4. Reviewers may change only a report's review state.
REVOKE UPDATE ON public.user_reports FROM anon, authenticated;
GRANT UPDATE (status, resolved_by, resolved_at, updated_at) ON public.user_reports TO authenticated;

-- 5. Announcements are written only by the app, which sets the author itself.
REVOKE INSERT, UPDATE ON public.announcements FROM anon, authenticated;