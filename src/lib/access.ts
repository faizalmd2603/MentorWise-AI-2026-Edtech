// Who may do what. The database stores "member" for students.
export type Role = "admin" | "team" | "student";
export type Permission =
  | "users.manage"
  | "security.view"
  | "announcements.manage"
  | "reports.review"
  | "events.host";

export const PERMISSIONS: Record<Permission, readonly Role[]> = {
  "users.manage": ["admin"],
  "security.view": ["admin"],
  "announcements.manage": ["admin", "team"],
  "reports.review": ["admin", "team"],
  "events.host": ["admin", "team"],
};

export const ROLE_LABEL: Record<Role, string> = { admin: "Admin", team: "Team", student: "Student" };

/** The strongest role in a list of stored role names; unknown names count as student. */
export function primaryRole(stored: readonly string[]): Role {
  if (stored.includes("admin")) return "admin";
  if (stored.includes("team")) return "team";
  return "student";
}

export function can(role: Role, permission: Permission): boolean {
  return PERMISSIONS[permission].includes(role);
}

/** Admin and team accounts must use an authenticator app; students may. */
export function requiresTwoStep(role: Role): boolean {
  return role !== "student";
}

/** Request limits, per window in seconds. */
export const LIMITS = {
  signInPerEmail: { limit: 8, window: 15 * 60 },
  signInPerVisitor: { limit: 30, window: 15 * 60 },
  signUpPerVisitor: { limit: 5, window: 60 * 60 },
  codePerVisitor: { limit: 10, window: 60 * 60 },
  chatBurst: { limit: 20, window: 10 * 60 },
  chatDaily: { limit: 200, window: 24 * 60 * 60 },
  resumeBurst: { limit: 30, window: 10 * 60 },
  resumeDaily: { limit: 150, window: 24 * 60 * 60 },
  imageBurst: { limit: 5, window: 10 * 60 },
  imageDaily: { limit: 20, window: 24 * 60 * 60 },
  mentorCallDaily: { limit: 6, window: 24 * 60 * 60 },
} as const;
export type LimitName = keyof typeof LIMITS;

/** How many events of one kind within 15 minutes trigger an email alert. */
export const ALERT_THRESHOLDS: Record<string, number> = {
  signin_failed: 10,
  signin_blocked: 5,
  bot_check_failed: 15,
  request_blocked: 40,
  rate_limited: 25,
  access_denied: 5,
};

export const EVENT_LABEL: Record<string, string> = {
  signin_failed: "Failed sign-in",
  signin_blocked: "Sign-in attempts blocked",
  signup_blocked: "Sign-up attempts blocked",
  bot_check_failed: "Bot check failed",
  request_blocked: "Suspicious request blocked",
  rate_limited: "Usage limit reached",
  access_denied: "Access refused",
  role_changed: "Role changed",
  admin_action: "Admin action",
  two_step_added: "Two-step sign-in added",
  two_step_removed: "Two-step sign-in removed",
};
