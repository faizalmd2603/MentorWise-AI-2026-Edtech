import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { getBotCheckKey } from "@/lib/security.functions";

export type BotCheckStatus = "required" | "not-required";

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme: "dark";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      "timeout-callback": () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = () => (window.turnstile ? resolve() : reject(new Error("Bot check unavailable")));
      script.onerror = () => reject(new Error("Bot check could not load"));
      document.head.appendChild(script);
    });
    scriptPromise.catch(() => {
      scriptPromise = null;
    });
  }
  return scriptPromise;
}

/** Cloudflare Turnstile, loaded only where a public form needs it. */
export function BotCheck({
  onToken,
  onStatus,
  className = "",
}: {
  onToken: (token: string | null) => void;
  onStatus: (status: BotCheckStatus) => void;
  className?: string;
}) {
  const getKey = useServerFn(getBotCheckKey);
  const getKeyRef = useRef(getKey);
  const containerRef = useRef<HTMLDivElement>(null);
  const tokenRef = useRef(onToken);
  const statusRef = useRef(onStatus);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    getKeyRef.current = getKey;
    tokenRef.current = onToken;
    statusRef.current = onStatus;
  }, [getKey, onToken, onStatus]);

  useEffect(() => {
    let cancelled = false;
    let widgetId: string | null = null;
    const container = containerRef.current;

    async function setup() {
      setFailed(false);
      try {
        const { siteKey } = await getKeyRef.current();
        if (cancelled) return;
        if (!siteKey) {
          setHidden(true);
          tokenRef.current(null);
          statusRef.current("not-required");
          return;
        }
        setHidden(false);
        statusRef.current("required");
        await loadTurnstile();
        if (cancelled || !container || !window.turnstile) return;
        container.replaceChildren();
        widgetId = window.turnstile.render(container, {
          sitekey: siteKey,
          theme: "dark",
          callback: (token) => tokenRef.current(token),
          "expired-callback": () => tokenRef.current(null),
          "error-callback": () => {
            tokenRef.current(null);
            setFailed(true);
          },
          "timeout-callback": () => tokenRef.current(null),
        });
      } catch {
        if (!cancelled) {
          setFailed(true);
          statusRef.current("required");
        }
      }
    }

    void setup();
    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [attempt]);

  if (hidden) return null;
  return (
    <div className={className}>
      <div ref={containerRef} className="min-h-[65px] w-full" aria-label="Security check" />
      {failed && (
        <div className="mt-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-center text-xs text-foreground" role="alert">
          The security check could not load.{" "}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
