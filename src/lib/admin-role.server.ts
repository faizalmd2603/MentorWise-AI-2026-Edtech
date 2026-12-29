// Access is decided by the caller's CURRENT role rows, never by an email
// allow-list, so removing a role revokes access immediately. The database's
// has_role also answers false for a suspended account. Admin and team accounts
// must have passed two-step sign-in in this session.
import { can, primaryRole, requiresTwoStep, type Permission, type Role } from "./access";
import { logSecurityEvent } from "./security-log.server";

type RoleRow = { role: string };
type AccessClient = {
  from: (table: "user_roles") => {
    select: (cols: string) => { eq: (col: string, value: string) => PromiseLike<{ data: RoleRow[] | null; error: unknown }> };
  };
  rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" | "team" }) => PromiseLike<{ data: unknown; error: unknown }>;
};
export type AccessContext = { supabase: unknown; userId: string; claims: Record<string, unknown> };

export const TWO_STEP_REQUIRED = "Two-step sign-in required. Set it up or enter your code on the Account page.";

export async function currentRole(supabase: unknown, userId: string): Promise<Role> {
  const { data, error } = await (supabase as AccessClient).from("user_roles").select("role").eq("user_id", userId);
  if (error) return "student";
  return primaryRole((data ?? []).map((r) => r.role));
}

/** Throws unless the caller's current role grants the permission and two-step sign-in is complete. */
export async function assertPermission(context: AccessContext, permission: Permission): Promise<Role> {
  const role = await currentRole(context.supabase, context.userId);
  const email = typeof context.claims["email"] === "string" ? context.claims["email"] : null;
  if (!can(role, permission)) {
    await logSecurityEvent({ kind: "access_denied", severity: "warn", actorId: context.userId, actorEmail: email, detail: { permission } });
    throw new Error("Forbidden: you don't have access to this.");
  }
  if (requiresTwoStep(role) && context.claims["aal"] !== "aal2") throw new Error(TWO_STEP_REQUIRED);
  // The database has the last word: it also refuses suspended accounts.
  const { data, error } = await (context.supabase as AccessClient).rpc("has_role", {
    _user_id: context.userId,
    _role: role === "admin" ? "admin" : "team",
  });
  if (error || data !== true) throw new Error("Forbidden: you don't have access to this.");
  return role;
}

/** Records something an admin or team member did. */
export async function logAdminAction(context: AccessContext, action: string, target?: string | null): Promise<void> {
  const email = typeof context.claims["email"] === "string" ? context.claims["email"] : null;
  await logSecurityEvent({
    kind: "admin_action",
    severity: "info",
    actorId: context.userId,
    actorEmail: email,
    detail: { action, target: target ?? null },
  });
}
