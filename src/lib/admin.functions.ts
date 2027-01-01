import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { assertPermission, logAdminAction } from "./admin-role.server";
import { alertNow, logSecurityEvent } from "./security-log.server";

export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPermission(context, "users.manage");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: authList, error: authErr } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    if (authErr) throw new Error(authErr.message);

    const ids = authList.users.map((u) => u.id);
    const { data: roles } = await supabaseAdmin
      .from("user_roles")
      .select("user_id, role")
      .in("user_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
    const { data: profiles } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, display_name, contact_number, institute")
      .in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);

    const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));
    const rolesByUser = new Map<string, string[]>();
    for (const r of roles ?? []) {
      const arr = rolesByUser.get(r.user_id) ?? [];
      arr.push(r.role);
      rolesByUser.set(r.user_id, arr);
    }

    return {
      users: authList.users.map((u) => {
        const p = profileById.get(u.id);
        return {
          id: u.id,
          email: u.email ?? "",
          created_at: u.created_at,
          last_sign_in_at: u.last_sign_in_at ?? null,
          banned_until: (u as any).banned_until ?? null,
          full_name: p?.full_name ?? null,
          display_name: p?.display_name ?? null,
          institute: p?.institute ?? null,
          contact_number: p?.contact_number ?? null,
          roles: rolesByUser.get(u.id) ?? [],
          two_step: (u.factors ?? []).some((f) => f.status === "verified"),
        };
      }),
    };
  });

const INVITES_PER_DAY = 20;

const InviteInput = z.object({
  email: z.string().email().max(254),
  full_name: z.string().min(1).max(120).optional(),
});

export const inviteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => InviteInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertPermission(context, "users.manage");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Bound outbound invitation emails: at most INVITES_PER_DAY across the app.
    const { data: recent, error: listErr } = await supabaseAdmin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (listErr) throw new Error("Could not check invitations. Try again.");
    const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const target = data.email.trim().toLowerCase();
    if (recent.users.some((u) => u.email?.toLowerCase() === target)) {
      throw new Error("This person already has an account or a pending invitation.");
    }
    const sentToday = recent.users.filter(
      (u) => u.invited_at && new Date(u.invited_at).getTime() > dayAgo,
    ).length;
    if (sentToday >= INVITES_PER_DAY) {
      throw new Error("Daily invitation limit reached. Try again tomorrow.");
    }

    const { data: invite, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(
      data.email,
      { data: data.full_name ? { full_name: data.full_name } : {} },
    );
    if (error) throw new Error(error.message);

    // Invitations only ever create a student account. A staff role is given
    // afterwards in Users, once the person has joined, so no staff access
    // exists for an address that has not accepted yet.
    await logAdminAction(context, "invited", data.email);
    return { ok: true, user_id: invite.user?.id ?? null };
  });

const RoleInput = z.object({
  user_id: z.string().uuid(),
  role: z.enum(["admin", "team", "student"]),
});

/** Sets one account's role. Students keep only the base role; admin and team add theirs on top. */
export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => RoleInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertPermission(context, "users.manage");
    if (data.user_id === context.userId) throw new Error("You cannot change your own role.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.role !== "student") {
      const { data: target, error: targetErr } = await supabaseAdmin.auth.admin.getUserById(data.user_id);
      if (targetErr || !target.user) throw new Error("Account not found.");
      if (!target.user.last_sign_in_at) {
        throw new Error("This person has not signed in yet. Give a staff role after they accept their invitation.");
      }
    }
    const { error: baseErr } = await supabaseAdmin
      .from("user_roles")
      .upsert({ user_id: data.user_id, role: "member" }, { onConflict: "user_id,role" });
    if (baseErr) throw new Error("Could not change the role. Try again.");
    for (const staff of ["admin", "team"] as const) {
      if (staff === data.role) {
        const { error } = await supabaseAdmin
          .from("user_roles")
          .upsert({ user_id: data.user_id, role: staff }, { onConflict: "user_id,role" });
        if (error) throw new Error("Could not change the role. Try again.");
      } else {
        const { error } = await supabaseAdmin.from("user_roles").delete().eq("user_id", data.user_id).eq("role", staff);
        if (error) throw new Error("Could not change the role. Try again.");
      }
    }
    await logAdminAction(context, `role set to ${data.role}`, data.user_id);
    if (data.role === "admin") await alertNow("role_changed", "An account was given the admin role.");
    return { ok: true };
  });

/** Removes a person's authenticator so they can set it up again, e.g. after losing their phone. */
export const resetUserTwoStep = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ user_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPermission(context, "users.manage");
    if (data.user_id === context.userId) throw new Error("Manage your own two-step sign-in on the Account page.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: list, error } = await supabaseAdmin.auth.admin.mfa.listFactors({ userId: data.user_id });
    if (error) throw new Error("Could not read this account's two-step sign-in.");
    for (const factor of list?.factors ?? []) {
      const { error: delErr } = await supabaseAdmin.auth.admin.mfa.deleteFactor({ userId: data.user_id, id: factor.id });
      if (delErr) throw new Error("Could not reset two-step sign-in.");
    }
    await logAdminAction(context, "two-step sign-in reset", data.user_id);
    await logSecurityEvent({ kind: "two_step_removed", severity: "high", actorId: context.userId, detail: { target: data.user_id, by: "admin" } });
    return { ok: true };
  });

const BanInput = z.object({
  user_id: z.string().uuid(),
  duration_hours: z.number().int().min(0).max(24 * 365),
});

export const banUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => BanInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertPermission(context, "users.manage");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ban_duration = data.duration_hours === 0 ? "none" : `${data.duration_hours}h`;
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.user_id, {
      ban_duration,
    } as any);
    if (error) throw new Error(error.message);
    await logAdminAction(context, data.duration_hours === 0 ? "suspension lifted" : "account suspended", data.user_id);
    return { ok: true };
  });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ user_id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertPermission(context, "users.manage");
    if (data.user_id === context.userId) throw new Error("Cannot delete your own account here.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.user_id);
    if (error) throw new Error(error.message);
    await logAdminAction(context, "account deleted", data.user_id);
    return { ok: true };
  });

const ReportInput = z.object({
  reported_user_id: z.string().uuid(),
  reason: z.string().min(3).max(120),
  details: z.string().max(2000).optional().default(""),
});

export const submitReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ReportInput.parse(d))
  .handler(async ({ data, context }) => {
    if (data.reported_user_id === context.userId) throw new Error("You cannot report yourself.");
    const { error } = await context.supabase.from("user_reports").insert({
      reporter_id: context.userId,
      reported_user_id: data.reported_user_id,
      reason: data.reason,
      details: data.details || null,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const listReports = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertPermission(context, "reports.review");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: reports, error } = await supabaseAdmin
      .from("user_reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(error.message);

    const ids = Array.from(
      new Set((reports ?? []).flatMap((r) => [r.reporter_id, r.reported_user_id])),
    );
    const { data: authList } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const emailById = new Map((authList?.users ?? []).map((u) => [u.id, u.email ?? ""]));
    return {
      reports: (reports ?? []).map((r) => ({
        ...r,
        reporter_email: emailById.get(r.reporter_id) ?? "",
        reported_email: emailById.get(r.reported_user_id) ?? "",
      })),
    };
  });

const ResolveInput = z.object({
  report_id: z.string().uuid(),
  status: z.enum(["open", "resolved", "dismissed"]),
});

export const resolveReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => ResolveInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertPermission(context, "reports.review");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("user_reports")
      .update({
        status: data.status,
        resolved_by: data.status === "open" ? null : context.userId,
        resolved_at: data.status === "open" ? null : new Date().toISOString(),
      })
      .eq("id", data.report_id);
    if (error) throw new Error(error.message);
    await logAdminAction(context, `report marked ${data.status}`, data.report_id);
    return { ok: true };
  });
