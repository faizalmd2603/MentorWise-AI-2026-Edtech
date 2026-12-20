-- A suspended (banned) account must lose every role immediately, even while an
-- already-issued session token is still valid.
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
$function$;

-- New reports always start open and unreviewed; only an admin can resolve them.
ALTER POLICY "Users can file reports" ON public.user_reports
  WITH CHECK (
    auth.uid() = reporter_id
    AND status = 'open'
    AND resolved_by IS NULL
    AND resolved_at IS NULL
  );