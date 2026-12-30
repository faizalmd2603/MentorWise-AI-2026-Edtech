import { afterEach, describe, expect, it, vi } from "vitest";
import { passesBotCheck } from "../security-log.server";

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: vi.fn(async () => ({ data: null, error: new Error("not used") })) },
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Turnstile verification", () => {
  it("stays optional until both keys are configured", async () => {
    vi.stubEnv("TURNSTILE_SITE_KEY", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(passesBotCheck(undefined, "signin")).resolves.toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts a token only when Cloudflare confirms it", async () => {
    vi.stubEnv("TURNSTILE_SITE_KEY", "test-site-key");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret-key");
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: true })));
    vi.stubGlobal("fetch", fetchMock);
    await expect(passesBotCheck("test-token", "signin")).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("fails closed when the keys exist but the token is rejected", async () => {
    vi.stubEnv("TURNSTILE_SITE_KEY", "test-site-key");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret-key");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ success: false }))));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(passesBotCheck("bad-token", "signin")).resolves.toBe(false);
  });
});
