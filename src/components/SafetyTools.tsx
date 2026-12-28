import { lazy, Suspense, useId, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, ArrowRight, CheckCircle2, Copy, Eye, EyeOff, KeyRound, Link2, Loader2, RefreshCw, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reviewOffer } from "@/lib/safety.functions";
import { OFFER_TEXT_MAX, breachCount, checkLink, generatePassword, scanOffer, scorePassword, type Flag, type LinkCheck, type RiskLevel } from "@/lib/safety";

const ChatMarkdown = lazy(() => import("@/components/ChatMarkdown").then((m) => ({ default: m.ChatMarkdown })));

const FIELD = "w-full rounded-lg border border-border bg-background/70 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-3 focus:ring-primary/25";
const OFFER_EXAMPLE = "Congratulations! You have been selected for a work from home data entry job. Earn Rs 3000 per day. No interview. Pay Rs 999 registration fee to confirm your seat within 2 hours. Contact HR on WhatsApp: hr.recruit2026@gmail.com";

function ToolCard({ id, icon, title, lead, children }: { id: string; icon: ReactNode; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 rounded-2xl border border-border bg-card/80 p-5 sm:p-7">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">{icon}</span>
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="font-display text-xl font-bold sm:text-2xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{lead}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Verdict({ level, none, flags }: { level: RiskLevel; none: string; flags: Flag[] }) {
  const high = level === "high";
  const title = high ? "High risk — do not pay, reply or click" : level === "caution" ? "Be careful — check these before you go further" : "No warning signs found";
  return (
    <div className={`mt-4 rounded-lg border p-4 ${high ? "border-destructive/50 bg-destructive/10" : level === "caution" ? "border-primary/40 bg-primary/5" : "border-border bg-background/60"}`}>
      <p className="flex items-center gap-2 font-semibold text-foreground">
        {high ? <ShieldAlert className="h-5 w-5 shrink-0 text-destructive" /> : level === "caution" ? <AlertTriangle className="h-5 w-5 shrink-0 text-primary" /> : <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />}
        {title}
      </p>
      {flags.length > 0 ? (
        <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
          {flags.map((f) => <li key={f.id} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{f.text}</li>)}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">{none}</p>
      )}
    </div>
  );
}

function OfferChecker() {
  const fieldId = useId();
  const review = useServerFn(reviewOffer);
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof scanOffer> | null>(null);
  const [ai, setAi] = useState<{ status: "idle" | "loading" | "done" | "limit" | "error"; reply: string }>({ status: "idle", reply: "" });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (text.trim().length < 20) return;
    setResult(scanOffer(text));
    setAi({ status: "idle", reply: "" });
  }

  async function askAi() {
    if (ai.status === "loading") return;
    setAi({ status: "loading", reply: "" });
    try {
      const out = await review({ data: { text: text.trim() } });
      setAi(out.ok ? { status: "done", reply: out.reply } : { status: out.reason === "limit" ? "limit" : "error", reply: "" });
    } catch {
      setAi({ status: "error", reply: "" });
    }
  }

  return (
    <ToolCard id="offer" icon={<ShieldAlert className="h-5 w-5" />} title="Fake job offer checker" lead="Paste a job, internship or recruiter message. The first check happens on your device and nothing is stored.">
      <form onSubmit={submit}>
        <label htmlFor={fieldId} className="sr-only">Job or internship message to check</label>
        <textarea id={fieldId} value={text} onChange={(e) => { setText(e.target.value); setResult(null); }} maxLength={OFFER_TEXT_MAX} rows={5} placeholder="Paste the message, email or WhatsApp text you received" className={`${FIELD} resize-y`} />
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Button type="button" variant="link" onClick={() => { setText(OFFER_EXAMPLE); setResult(null); }} className="h-auto min-w-0 justify-start px-0 text-muted-foreground">Use an example</Button>
          <Button type="submit" disabled={text.trim().length < 20} className="rounded-full px-5">Check this message <ArrowRight /></Button>
        </div>
      </form>
      <div aria-live="polite">
        {result && (
          <>
            <Verdict level={result.level} flags={result.flags} none="None of the usual scam patterns appear. That is not proof it is genuine: confirm the company's official website and email address yourself before you share any documents." />
            {ai.status === "idle" && (
              <Button type="button" variant="outline" onClick={askAi} className="mt-4 rounded-full"><Sparkles /> Get an AI second opinion</Button>
            )}
            {ai.status === "loading" && <p className="mt-4 inline-flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Reading the message…</p>}
            {ai.status === "done" && (
              <div className="mt-4 rounded-lg border border-border bg-background/60 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">AI second opinion</p>
                <Suspense fallback={<p className="whitespace-pre-wrap text-sm leading-relaxed">{ai.reply}</p>}><ChatMarkdown content={ai.reply} /></Suspense>
                <p className="mt-3 text-xs text-muted-foreground">An AI can be wrong. Treat this as advice, not a guarantee.</p>
              </div>
            )}
            {ai.status === "limit" && <p className="mt-4 text-sm text-foreground">You've used today's free AI answers. <Link to="/auth" className="font-semibold text-primary underline underline-offset-4">Sign in free</Link> to keep going. The on-device check above still works without limit.</p>}
            {ai.status === "error" && <p className="mt-4 text-sm text-destructive">The AI couldn't answer just now. The check above still stands; please try again in a moment.</p>}
          </>
        )}
      </div>
    </ToolCard>
  );
}

function LinkChecker() {
  const fieldId = useId();
  const [value, setValue] = useState("");
  const [result, setResult] = useState<LinkCheck | null>(null);
  return (
    <ToolCard id="link" icon={<Link2 className="h-5 w-5" />} title="Suspicious link checker" lead="Paste a link before you tap it. The link is only read as text on your device and is never opened.">
      <form onSubmit={(e) => { e.preventDefault(); if (value.trim()) setResult(checkLink(value)); }} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label htmlFor={fieldId} className="sr-only">Link to check</label>
        <input id={fieldId} type="text" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={2000} value={value} onChange={(e) => { setValue(e.target.value); setResult(null); }} placeholder="e.g. linkedin.com.jobs-verify.xyz/login" className={FIELD} />
        <Button type="submit" disabled={!value.trim()} className="h-auto rounded-full px-5 py-3">Check link</Button>
      </form>
      <div aria-live="polite">
        {result && !result.valid && <p className="mt-4 text-sm text-destructive">That doesn't look like a web link. Paste the full address, for example https://example.com/page.</p>}
        {result?.valid && (
          <>
            <p className="mt-4 text-sm text-muted-foreground">The site this link really opens: <strong className="break-all text-foreground">{result.host}</strong></p>
            <Verdict level={result.level} flags={result.flags} none="The address itself shows none of the usual tricks. That is not proof the site is safe: only sign in if this is the exact site name you expected." />
          </>
        )}
      </div>
    </ToolCard>
  );
}

async function sha1Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

function PasswordChecker() {
  const fieldId = useId();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [leak, setLeak] = useState<{ status: "idle" | "loading" | "done" | "error"; count: number }>({ status: "idle", count: 0 });
  const rating = scorePassword(password);

  async function checkLeak() {
    if (!password || leak.status === "loading") return;
    setLeak({ status: "loading", count: 0 });
    try {
      const hash = await sha1Hex(password);
      const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`);
      if (!res.ok) throw new Error("lookup failed");
      setLeak({ status: "done", count: breachCount(await res.text(), hash.slice(5)) });
    } catch {
      setLeak({ status: "error", count: 0 });
    }
  }

  return (
    <ToolCard id="password" icon={<KeyRound className="h-5 w-5" />} title="Password strength and leak check" lead="Your password stays on this device. The leak check sends only the first 5 characters of a scrambled fingerprint, never the password.">
      <label htmlFor={fieldId} className="sr-only">Password to check</label>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <input id={fieldId} type={show ? "text" : "password"} autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={128} value={password} onChange={(e) => { setPassword(e.target.value); setLeak({ status: "idle", count: 0 }); }} placeholder="Type a password to test" className={FIELD} />
        <Button type="button" variant="outline" size="icon" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow((s) => !s)} className="h-auto w-12">{show ? <EyeOff /> : <Eye />}</Button>
      </div>
      {password && (
        <div className="mt-4">
          <div className="grid grid-cols-5 gap-1.5" role="img" aria-label={`Strength: ${rating.label}`}>
            {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`h-2 rounded-full transition-colors ${i <= rating.score ? (rating.score < 2 ? "bg-destructive" : "bg-primary") : "bg-muted"}`} />)}
          </div>
          <p className="mt-2 text-sm font-semibold text-foreground" aria-live="polite">{rating.label}</p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {rating.tips.map((t) => <li key={t} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{t}</li>)}
          </ul>
          <Button type="button" variant="outline" onClick={checkLeak} disabled={leak.status === "loading"} className="mt-4 rounded-full">
            {leak.status === "loading" ? <><Loader2 className="animate-spin" /> Checking…</> : <><ShieldCheck /> Check if it has leaked</>}
          </Button>
          <div aria-live="polite">
            {leak.status === "done" && leak.count > 0 && <p className="mt-3 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-foreground"><strong>Found in known leaks {leak.count.toLocaleString("en-IN")} times.</strong> Attackers try these first. Change it everywhere you use it.</p>}
            {leak.status === "done" && leak.count === 0 && <p className="mt-3 rounded-lg border border-border bg-background/60 p-3 text-sm text-muted-foreground">Not found in the public list of leaked passwords. Keep it unique to one account.</p>}
            {leak.status === "error" && <p className="mt-3 text-sm text-destructive">The leak list couldn't be reached. Check your connection and try again.</p>}
          </div>
        </div>
      )}
    </ToolCard>
  );
}

function PasswordGenerator() {
  const sliderId = useId();
  const [length, setLength] = useState(16);
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState(false);
  const make = (size = length) => { setValue(generatePassword(size)); setCopied(false); };
  async function copy() {
    try { await navigator.clipboard.writeText(value); setCopied(true); } catch { setCopied(false); }
  }
  return (
    <ToolCard id="generator" icon={<RefreshCw className="h-5 w-5" />} title="Strong password generator" lead="Made on your device with your browser's secure random numbers. Nothing is sent or saved.">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <label htmlFor={sliderId} className="text-sm text-muted-foreground">Length: <strong className="text-foreground">{length} characters</strong>
          <input id={sliderId} type="range" min={12} max={32} value={length} onChange={(e) => { const n = Number(e.target.value); setLength(n); if (value) make(n); }} className="mt-2 block w-full accent-primary" />
        </label>
        <Button type="button" onClick={() => make()} className="rounded-full px-5"><RefreshCw /> {value ? "Make another" : "Generate password"}</Button>
      </div>
      {value && (
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-background/60 p-3">
          <output className="min-w-0 break-all font-mono text-base text-foreground">{value}</output>
          <Button type="button" variant="outline" onClick={copy} className="shrink-0 rounded-full">{copied ? <><CheckCircle2 /> Copied</> : <><Copy /> Copy</>}</Button>
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Save it in your phone's or browser's password manager instead of a note or chat.</p>
    </ToolCard>
  );
}

export function SafetyTools() {
  return (
    <div className="space-y-6">
      <OfferChecker />
      <LinkChecker />
      <PasswordChecker />
      <PasswordGenerator />
    </div>
  );
}
