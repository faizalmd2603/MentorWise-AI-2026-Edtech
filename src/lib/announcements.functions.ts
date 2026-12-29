import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { sanitizeAnnouncementHtml, htmlToPlainText } from "./sanitize";
import { assertPermission, currentRole, logAdminAction } from "./admin-role.server";
import { announcementImagePaths } from "./announcement-images";

export const listAnnouncements = createServerFn({ method: "GET" }).handler(
  async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("announcements")
      .select("id, title, body, body_html, author_name, created_at")
      // Same rule as the database policy: only already-published rows are public.
      .lte("created_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error("Could not load announcements");
    return { announcements: data ?? [] };
  },
);

export const createAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { title: string; bodyHtml: string }) =>
    z
      .object({
        title: z.string().trim().min(3).max(200),
        bodyHtml: z.string().trim().min(3).max(200_000),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertPermission(context, "announcements.manage");
    const email = context.claims.email?.toLowerCase();

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    let authorName = "MentorWise AI team";
    if (email === "mentorwiseaiedtech@gmail.com") authorName = "Mohammed Faizal. M (Founder & CEO)";
    else if (email === "saifahmedmentorwise@gmail.com") authorName = "Saif Ahmed. Z (Co-Founder)";
    else {
      const { data: prof } = await supabaseAdmin
        .from("profiles")
        .select("full_name, display_name")
        .eq("id", context.userId)
        .maybeSingle();
      const name = prof?.display_name || prof?.full_name;
      if (name) authorName = `${name} (MentorWise AI team)`;
    }

    const safeHtml = sanitizeAnnouncementHtml(data.bodyHtml);
    const plainBody = htmlToPlainText(safeHtml).slice(0, 8000);

    const { data: ins, error: insErr } = await supabaseAdmin
      .from("announcements")
      .insert({
        author_id: context.userId,
        author_name: authorName,
        title: data.title,
        body: plainBody,
        body_html: safeHtml,
      })
      .select("id, title, body, body_html, author_name, created_at")
      .single();
    if (insErr || !ins) throw new Error("Could not save announcement");

    // Fan-out emails to all registered members (don't block the response on it)
    void broadcastAnnouncement(ins.id, ins.title, safeHtml, authorName);

    await logAdminAction(context, "announcement published", ins.title);
    return { announcement: ins };
  });

async function broadcastAnnouncement(
  announcementId: string,
  title: string,
  bodyHtml: string,
  authorName: string,
) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { sendGmail, announcementEmailTemplate } = await import("./gmail.server");

  const { data: members } = await supabaseAdmin
    .from("profiles")
    .select("email");
  if (!members || members.length === 0) return;

  const tpl = announcementEmailTemplate({ title, bodyHtml, authorName });

  for (const m of members) {
    const recipient = m.email;
    if (!recipient) continue;
    const result = await sendGmail({
      to: recipient,
      subject: tpl.subject,
      html: tpl.html,
    });
    await supabaseAdmin.from("announcement_email_log").insert({
      announcement_id: announcementId,
      recipient_email: recipient,
      status: result.ok ? "sent" : "failed",
      error_message: result.ok ? null : result.error?.slice(0, 500),
    });
    await new Promise((r) => setTimeout(r, 120));
  }
}

export const deleteAnnouncement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) =>
    z.object({ id: z.string().uuid() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertPermission(context, "announcements.manage");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("announcements")
      .select("body_html")
      .eq("id", data.id)
      .maybeSingle();
    const { error } = await supabaseAdmin
      .from("announcements")
      .delete()
      .eq("id", data.id);
    if (error) throw new Error("Could not delete");

    // Remove the announcement's stored images too, so links that were already
    // shared stop working once the announcement is gone. Images still used by
    // another announcement are kept.
    const paths = announcementImagePaths(existing?.body_html);
    if (paths.length) {
      const { data: rest } = await supabaseAdmin
        .from("announcements")
        .select("body_html")
        .like("body_html", "%announcement-images%");
      const stillUsed = new Set((rest ?? []).flatMap((r) => announcementImagePaths(r.body_html)));
      const removable = paths.filter((p) => !stillUsed.has(p));
      if (removable.length) {
        const { error: rmErr } = await supabaseAdmin.storage
          .from("announcement-images")
          .remove(removable);
        if (rmErr) console.error("Could not remove announcement images", rmErr.message);
      }
    }
    await logAdminAction(context, "announcement deleted", data.id);
    return { ok: true };
  });

export const getMe = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email = context.claims.email?.toLowerCase() ?? null;
    return {
      userId: context.userId,
      email,
      isAdmin: (await currentRole(context.supabase, context.userId)) === "admin",
    };
  });
