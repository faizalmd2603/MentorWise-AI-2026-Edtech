// Pure request screening: returns why a request is refused, or null to let it through.
const PROBE_PATH =
  /(^|\/)(\.env|\.git|\.aws|\.ssh|wp-admin|wp-login|wp-content|wp-includes|xmlrpc|phpmyadmin|cgi-bin|vendor\/phpunit)(\/|\.|$)|\.(php\d?|aspx?|jsp|cgi|sql|bak|ini)$/i;
const ATTACK_TEXT =
  /<script|javascript:|\bunion\s+(all\s+)?select\b|\bselect\b.+\bfrom\b.+information_schema|\/etc\/passwd|\.\.\/|\.\.\\|\x00|\$\{jndi:/i;

export const MAX_URL_LENGTH = 4096;
export const MAX_BODY_BYTES = 20 * 1024 * 1024;

export type Verdict = { status: 400 | 404 | 405 | 413 | 414; reason: string } | null;

function decode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
}

export function inspectRequest(method: string, url: string, contentLength: string | null): Verdict {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { status: 400, reason: "bad_url" };
  }
  // Platform email callbacks authenticate themselves.
  if (parsed.pathname.startsWith("/lovable/")) return null;
  const verb = method.toUpperCase();
  if (verb === "TRACE" || verb === "CONNECT" || verb === "TRACK") return { status: 405, reason: "method" };
  if (url.length > MAX_URL_LENGTH) return { status: 414, reason: "long_url" };
  const size = Number(contentLength ?? "0");
  if (Number.isFinite(size) && size > MAX_BODY_BYTES) return { status: 413, reason: "large_body" };
  const path = decode(parsed.pathname);
  if (PROBE_PATH.test(path)) return { status: 404, reason: "probe_path" };
  if (ATTACK_TEXT.test(path)) return { status: 400, reason: "attack_path" };
  if (parsed.search && ATTACK_TEXT.test(decode(parsed.search))) return { status: 400, reason: "attack_query" };
  return null;
}
