import { getRequest, getRequestIP } from "@tanstack/react-start/server";
import { ALERT_THRESHOLDS, EVENT_LABEL, LIMITS, type LimitName } from "./access";

type Severity = "info" | "warn" | "high";
export type SecurityEvent = {
  kind: string;
  severity?: Severity;
  actorId?: string | null;
  actorEmail?: string | null;
  detail?: Record<string, string | number | boolean | null>;
};

const TEAM_INBOX = "mentorwiseaiedtech@gmail.com";

/** Scrambled visitor address from the hosting edge only; the address itself is never stored. */
export async function visitorHash(request?: Request): Promise<string | null> {
  let req = request;
  let ip: string | null = null;
  try {
    req = req ?? getRequest();
    ip = req?.headers.get("cf-connecting-ip")?.trim() || (request ? null : getRequestIP() || null);
  } catch {
    ip = req?.headers.get("cf-connecting-ip")?.trim() || null;
  }
  if (!ip) return null;
  return sha(`mentorwise-visitor:${ip}`, 24);
}

export async function sha(text: string, length = 32): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").slice(0, length);
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function sendAlert(kind: string, count: number | null, note: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: claimed } = await supabaseAdmin.rpc("claim_security_alert", { p_kind: kind, p_cooldown_seconds: 3600 });
  if (claimed !== true) return;
  const recipients = new Set<string>([TEAM_INBOX]);
  const { data: admins } = await supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin").limit(5);
  for (const row of admins ?? []) {
    const { data } = await supabaseAdmin.auth.admin.getUserById(row.user_id);
    if (data.user?.email) recipients.add(data.user.email.toLowerCase());
  }
  const label = EVENT_LABEL[kind] ?? kind;
  const html = `<div style="font-family:Arial,sans-serif;color:#111;max-width:520px">
<h2 style="margin:0 0 8px">Security alert: ${esc(label)}</h2>
<p>${count === null ? esc(note) : `${count} events of this kind in the last 15 minutes. ${esc(note)}`}</p>
<p>Open the security screen in the admin area of MentorWise AI to see the details. You will get at most one email an hour for this kind of event.</p>
</div>`;
  const { sendGmail } = await import("./gmail.server");
  for (const to of recipients) {
    const sent = await sendGmail({ to, subject: `MentorWise AI security alert: ${label}`, html });
    if (!sent.ok) console.error("Security alert email failed");
  }
}

/** Records a security event and emails the admins on a spike. Never throws. */
export async function logSecurityEvent(event: SecurityEvent, request?: Request): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("log_security_event", {
      p_kind: event.kind,
      p_severity: event.severity ?? "info",
      p_actor: (event.actorId ?? null) as string,
      p_email: (event.actorEmail ?? null) as string,
      p_ip_hash: (await visitorHash(request)) as string,
      p_detail: event.detail ?? {},
      p_cap: 30,
    });
    if (error || typeof data !== "number") return;
    const threshold = ALERT_THRESHOLDS[event.kind];
    if (threshold !== undefined && data >= threshold) {
      await sendAlert(event.kind, data, "This is more than usual and may be an attack.");
    }
  } catch {
    console.error("Security event could not be recorded");
  }
}

/** Emails the admins straight away about one important change. */
export async function alertNow(kind: string, note: string): Promise<void> {
  try {
    await sendAlert(kind, null, note);
  } catch {
    console.error("Security alert could not be sent");
  }
}

/** Counts one use against a named limit. False when the allowance is used up. Fails open on a database error. */
export async function withinLimit(name: LimitName, subject: string): Promise<boolean> {
  const rule = LIMITS[name];
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("consume_rate", {
      p_key: `${name}:${subject}`,
      p_limit: rule.limit,
      p_window_seconds: rule.window,
    });
    if (error) return true;
    return data === true;
  } catch {
    return true;
  }
}

/** Per-account cap for a signed-in AI tool: a short burst limit and a daily limit. */
export async function enforceAiUsage(
  userId: string,
  burst: LimitName,
  daily: LimitName,
  tool: string,
): Promise<void> {
  if (!(await withinLimit(burst, userId))) {
    await logSecurityEvent({ kind: "rate_limited", severity: "warn", actorId: userId, detail: { tool, window: "burst" } });
    throw new Error("You're going a little fast. Please wait a few minutes and try again.");
  }
  if (!(await withinLimit(daily, userId))) {
    await logSecurityEvent({ kind: "rate_limited", severity: "warn", actorId: userId, detail: { tool, window: "day" } });
    throw new Error("You've reached today's limit for this tool. It resets within 24 hours.");
  }
}

/** Checks a bot-check token. Passes when the check is not configured yet. */
export async function passesBotCheck(token: string | undefined, action: string): Promise<boolean> {
  const secret = process.env["TURNSTILE_SECRET_KEY"];
  if (!secret || !process.env["TURNSTILE_SITE_KEY"]) return true;
  let ok = false;
  if (token) {
    try {
      const body = new URLSearchParams({ secret, response: token });
      const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
      const json = (await res.json()) as { success?: boolean };
      ok = json.success === true;
    } catch {
      ok = false;
    }
  }
  if (!ok) await logSecurityEvent({ kind: "bot_check_failed", severity: "warn", detail: { action } });
  return ok;
}
