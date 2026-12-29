import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";
import { inspectRequest } from "./lib/waf";

// Refuses probing and oversized requests before any page or server code runs.
const screenMiddleware = createMiddleware().server(async ({ next, request }) => {
  const verdict = inspectRequest(request.method, request.url, request.headers.get("content-length"));
  if (!verdict) return next();
  const { logSecurityEvent } = await import("./lib/security-log.server");
  await logSecurityEvent(
    { kind: "request_blocked", severity: "warn", detail: { reason: verdict.reason, path: new URL(request.url).pathname.slice(0, 120) } },
    request,
  );
  return new Response(verdict.status === 404 ? "Not found" : "Request refused", {
    status: verdict.status,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
});

const errorMiddleware = createMiddleware().server(async ({ next, request }) => {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/lovable/")) {
    return next();
  }
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [screenMiddleware, errorMiddleware],
}));
