import { getRequest, getRequestIP } from "@tanstack/react-start/server";
import { TRIAL_DAILY_LIMIT, TRIAL_SITE_DAILY_LIMIT } from "./trial";

/** Scrambled visitor key: the address itself is never stored. */
async function visitorKey(): Promise<{ key: string; trusted: boolean }> {
  const req = getRequest();
  // Only the hosting edge's address is trusted; visitor-writable forwarding headers are ignored.
  const ip = req?.headers.get("cf-connecting-ip")?.trim() || getRequestIP() || null;
  const bytes = new TextEncoder().encode(`mentorwise-trial:${ip ?? "unknown"}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const key = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  return { key, trusted: ip !== null };
}

/** Counts one free answer for this visitor. False when today's allowance is used up. */
export async function consumeTrial(): Promise<boolean> {
  const { key, trusted } = await visitorKey();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("consume_trial", {
    p_key: key,
    // Requests without a trusted address share one wider bucket.
    p_limit: trusted ? TRIAL_DAILY_LIMIT : TRIAL_DAILY_LIMIT * 10,
    p_site_limit: TRIAL_SITE_DAILY_LIMIT,
  });
  if (error) {
    console.error("Trial allowance check failed");
    return false;
  }
  if (data !== true) {
    const { logSecurityEvent } = await import("./security-log.server");
    await logSecurityEvent({ kind: "rate_limited", severity: "info", detail: { tool: "free sample answer" } });
  }
  return data === true;
}
