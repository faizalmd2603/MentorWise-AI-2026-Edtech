// Admin access is decided by the caller's CURRENT role row, never by an
// email allow-list, so removing the role revokes access immediately.
type RoleClient = {
  rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: unknown; error: unknown }>;
};

export async function isCurrentAdmin(supabase: unknown, userId: string): Promise<boolean> {
  const { data, error } = await (supabase as RoleClient).rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  return !error && data === true;
}

export async function assertCurrentAdmin(supabase: unknown, userId: string): Promise<void> {
  if (!(await isCurrentAdmin(supabase, userId))) throw new Error("Forbidden: admin only");
}
