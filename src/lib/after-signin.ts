/** Where to send someone once a sign-in that leaves the site (Google) has come back. */
const KEY = "mw:after-signin";

/** Only same-site paths are accepted, so a stored value can never send someone elsewhere. */
export function safeReturnPath(value: string | null | undefined): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

export function rememberReturnPath(path: string) {
  try { if (safeReturnPath(path)) sessionStorage.setItem(KEY, path); } catch { /* storage unavailable */ }
}

export function takeReturnPath(): string | null {
  try {
    const value = safeReturnPath(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
    return value;
  } catch { return null; }
}

/** Turns a raw network failure into something a visitor can act on. */
export function signInErrorMessage(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (!message) return fallback;
  if (/failed to fetch|networkerror|load failed/i.test(message)) {
    return "We couldn't reach the sign-in service. Check your internet connection and try again.";
  }
  return message;
}
