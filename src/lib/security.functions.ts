import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { can, requiresTwoStep, type Permission, PERMISSIONS } from "./access";
import { assertPermission, currentRole } from "./admin-role.server";
import { logSecurityEvent, passesBotCheck, sha, visitorHash, withinLimit } from "./security-log.server";

const Email = z.string().trim().toLowerCase().email().max(254);
const BotToken = z.string().max(4096).optional();

/** The signed-in person's role, what it allows, and whether this session passed two-step sign-in. */
export const getMyAccess = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await currentRole(context.supabase, context.userId);
    const permissions = (Object.keys(PERMISSIONS) as Permission[]).filter((p) => can(role, p));
    return {
      role,
      permissions,
      twoStepRequired: requiresTwoStep(role),
      twoStepDone: context.claims["aal"] === "aal2",
    };
  });

/** Public: the bot-check site key, or null while the check is not set up. */
export const getBotCheckKey = createServerFn({ method: "GET" }).handler(async () => {
  const siteKey = process.env["TURNSTILE_SITE_KEY"];
  return { siteKey: siteKey && process.env["TURNSTILE_SECRET_KEY"] ? siteKey : null };
});

type Gate = { ok: true } | { ok: false; error: string };

/** Public: runs before the browser sends a password, to cap attempts and check for bots. */
export const beginSignIn = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ email: Email, botToken: BotToken }).parse(d))
  .handler(async ({ data }): Promise<Gate> => {
    const visitor = (await visitorHash()) ?? "unknown";
    const emailKey = await sha(`${data.email}|${visitor}`);
    const allowed = (await withinLimit("signInPerVisitor", visitor)) && (await withinLimit("signInPerEmail", emailKey));
    if (!allowed) {
      await logSecurityEvent({ kind: "signin_blocked", severity: "warn", actorEmail: data.email });
      return { ok: false, error: "Too many sign-in attempts. Please wait 15 minutes and try again." };
    }
    if (!(await passesBotCheck(data.botToken, "signin"))) {
      return { ok: false, error: "Please complete the security check and try again." };
    }
    return { ok: true };
  });

/** Public: the sign-in form reports a wrong password so the admins can see failed attempts. */
export const noteSignInFailure = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ email: Email }).parse(d))
  .handler(async ({ data }) => {
    await logSecurityEvent({ kind: "signin_failed", severity: "warn", actorEmail: data.email });
    return { ok: true };
  });

/** Public: runs before a new account is created. */
export const beginSignUp = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ email: Email, botToken: BotToken }).parse(d))
  .handler(async ({ data }): Promise<Gate> => {
    const visitor = (await visitorHash()) ?? "unknown";
    if (!(await withinLimit("signUpPerVisitor", visitor))) {
      await logSecurityEvent({ kind: "signup_blocked", severity: "warn", actorEmail: data.email });
      return { ok: false, error: "Too many sign-ups from this connection. Please try again in an hour." };
    }
    if (!(await passesBotCheck(data.botToken, "signup"))) {
      return { ok: false, error: "Please complete the security check and try again." };
    }
    return { ok: true };
  });

/** Records that the signed-in person added or removed an authenticator. */
export const noteTwoStepChange = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ action: z.enum(["added", "removed"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : null;
    await logSecurityEvent({
      kind: data.action === "added" ? "two_step_added" : "two_step_removed",
      severity: data.action === "added" ? "info" : "warn",
      actorId: context.userId,
      actorEmail: email,
    });
    return { ok: true };
  });

const OverviewInput = z.object({
  hours: z.number().int().min(1).max(24 * 30).default(24),
  kind: z.string().max(40).optional(),
});

/** Admin only: totals, the hourly trend and the latest events. */
export const getSecurityOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => OverviewInput.parse(d ?? {}))
  .handler(async ({ data, context }) => {
    await assertPermission(context, "security.view");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: totals, error } = await supabaseAdmin.rpc("security_overview", { p_hours: data.hours });
    if (error) throw new Error("The security log is unavailable right now.");
    let query = supabaseAdmin
      .from("security_events")
      .select("id, created_at, kind, severity, actor_email, ip_hash, detail")
      .order("id", { ascending: false })
      .limit(100);
    if (data.kind) query = query.eq("kind", data.kind);
    const { data: events, error: evErr } = await query;
    if (evErr) throw new Error("The security log is unavailable right now.");

    // Admin and team accounts that have not set up two-step sign-in yet.
    const { data: staffRows } = await supabaseAdmin.from("user_roles").select("user_id, role").in("role", ["admin", "team"]);
    const staff: { email: string; role: string; twoStep: boolean }[] = [];
    const seen = new Set<string>();
    for (const row of staffRows ?? []) {
      if (seen.has(row.user_id) || seen.size >= 25) continue;
      seen.add(row.user_id);
      const { data: u } = await supabaseAdmin.auth.admin.getUserById(row.user_id);
      staff.push({
        email: u.user?.email ?? "",
        role: (staffRows ?? []).some((r) => r.user_id === row.user_id && r.role === "admin") ? "admin" : "team",
        twoStep: (u.user?.factors ?? []).some((f) => f.status === "verified"),
      });
    }
    const t = (totals ?? {}) as { by_kind?: Record<string, number>; hourly?: { hour: string; count: number }[] };
    return {
      byKind: t.by_kind ?? {},
      hourly: t.hourly ?? [],
      events: (events ?? []).map((e) => ({
        id: e.id,
        at: e.created_at,
        kind: e.kind,
        severity: e.severity,
        email: e.actor_email,
        source: e.ip_hash ? e.ip_hash.slice(0, 8) : null,
        detail: JSON.stringify(e.detail ?? {}),
      })),
      staff,
      botCheckOn: Boolean(process.env["TURNSTILE_SITE_KEY"] && process.env["TURNSTILE_SECRET_KEY"]),
    };
  });
