const BUCKET = "announcement-images";

// Storage paths of the private announcement images referenced by an
// announcement's HTML, so they can be removed together with the announcement.
export function announcementImagePaths(html: string | null | undefined): string[] {
  if (!html) return [];
  const re = new RegExp(`/storage/v1/object/(?:sign|public|authenticated)/${BUCKET}/([^?"'\\s<>]+)`, "g");
  const out = new Set<string>();
  for (const m of html.matchAll(re)) {
    let p = m[1];
    try {
      p = decodeURIComponent(p);
    } catch {
      continue;
    }
    if (!p || p.includes("..") || p.startsWith("/")) continue;
    out.add(p);
  }
  return [...out];
}
