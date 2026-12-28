import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { AGENTS } from "@/lib/agents";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const BASE_URL = "https://mentorwiseai.store";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        // lastmod is emitted only when a page's content was actually updated.

        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "daily", priority: "1.0", lastmod: "2026-12-20" },
          { path: "/agents", changefreq: "daily", priority: "0.95", lastmod: "2026-10-04" },
          { path: "/events", changefreq: "daily", priority: "0.95" },
          { path: "/feed", changefreq: "daily", priority: "0.9" },
          { path: "/about", changefreq: "monthly", priority: "0.75" },
          { path: "/founders", changefreq: "monthly", priority: "0.75", lastmod: "2026-08-28" },
          { path: "/contact", changefreq: "monthly", priority: "0.6" },
          { path: "/resources/job-search-sites", changefreq: "monthly", priority: "0.7" },
          { path: "/blog", changefreq: "weekly", priority: "0.8" },
          { path: "/hall-of-fame", changefreq: "monthly", priority: "0.85" },
          { path: "/compare", changefreq: "weekly", priority: "0.85", lastmod: "2026-12-11" },
          {
            path: "/compare/unstop-alternatives",
            changefreq: "weekly",
            priority: "0.9",
            lastmod: "2026-09-07",
          },
          {
            path: "/compare/internshala-vs-mentorwise-ai",
            changefreq: "weekly",
            priority: "0.9",
            lastmod: "2026-09-07",
          },
          {
            path: "/compare/prepinsta-alternatives",
            changefreq: "weekly",
            priority: "0.9",
            lastmod: "2026-09-07",
          },
          { path: "/faq", changefreq: "monthly", priority: "0.85", lastmod: "2026-09-09" },
          { path: "/free", changefreq: "weekly", priority: "0.85", lastmod: "2026-12-28" },
          { path: "/free/online-safety", changefreq: "weekly", priority: "0.9", lastmod: "2026-12-28" },
          {
            path: "/free/resume-builder",
            changefreq: "weekly",
            priority: "0.9",
            lastmod: "2026-09-09",
          },
          {
            path: "/free/mock-interview-practice",
            changefreq: "weekly",
            priority: "0.9",
            lastmod: "2026-09-09",
          },
          {
            path: "/free/internships-for-students",
            changefreq: "weekly",
            priority: "0.9",
            lastmod: "2026-09-09",
          },
          {
            path: "/free/online-courses-with-certificates",
            changefreq: "weekly",
            priority: "0.9",
            lastmod: "2026-09-09",
          },

          ...AGENTS.map((a) => ({
            path: `/agents/${a.id}`,
            changefreq: "weekly" as const,
            priority: "0.85",
          })),
        ];

        // Add published blog articles from the database
        try {
          const url = process.env['SUPABASE_URL'];
          const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
          if (!url || !key) throw new Error("Sitemap content is temporarily unavailable");
          {
            const sb = createClient<Database>(url, key, {
              auth: { persistSession: false, autoRefreshToken: false },
              global: { fetch: (input, init) => {
                const headers = new Headers(init?.headers);
                if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
                headers.set('apikey', key);
                return fetch(input, { ...init, headers });
              } },
            });
            let offset = 0;
            while (true) {
            const { data, error } = await sb
              .from("articles")
              .select("slug,updated_at")
              .eq("status", "published")
              .eq("language_code", "en")
              .order("slug", { ascending: true })
              .range(offset, offset + 499);
            if (error) throw error;
            if (!data?.length) break;
            for (const row of data ?? []) {
              entries.push({
                path: `/blog/${row.slug}`,
                changefreq: "monthly",
                priority: "0.9",
                ...(row.updated_at ? { lastmod: row.updated_at.slice(0, 10) } : {}),
              });
            }
            offset += data.length;
            }
          }
        } catch (err) {
          console.error("[sitemap] articles fetch failed", err);
          return new Response("Sitemap is temporarily unavailable", { status: 503 });
        }

        // Auth-only routes are intentionally excluded from the sitemap:
        // /admin, /admin/users, /admin/reports, /admin/announcements and
        // /events/$eventId all require sign-in and carry robots noindex.

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=600, s-maxage=3600",
          },
        });
      },
    },
  },
});
