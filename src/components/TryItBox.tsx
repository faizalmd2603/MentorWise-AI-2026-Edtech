import { lazy, Suspense, useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { AGENTS } from "@/lib/agents";
import { Button } from "@/components/ui/button";
import { tryAgent } from "@/lib/trial.functions";
import { TRIAL_QUESTION_MAX, type TRIAL_AGENT_IDS } from "@/lib/trial";

const ChatMarkdown = lazy(() => import("@/components/ChatMarkdown").then((m) => ({ default: m.ChatMarkdown })));

type TrialAgentId = (typeof TRIAL_AGENT_IDS)[number];

const CHOICES: { id: TrialAgentId; label: string; placeholder: string }[] = [
  { id: "resume", label: "Resume", placeholder: "Paste one line from your resume, e.g. “Worked on college fest marketing”" },
  { id: "interview", label: "Interview", placeholder: "e.g. How do I answer “Tell me about yourself” as a B.Com fresher?" },
  { id: "internship", label: "Internships", placeholder: "e.g. How do I get a finance internship with no experience?" },
  { id: "linkedin", label: "LinkedIn", placeholder: "e.g. Write a LinkedIn headline for a final-year BBA student" },
  { id: "email", label: "Email", placeholder: "e.g. Write a short email asking HR about my application status" },
];

const EXAMPLES: Record<string, string> = {
  resume: "Rewrite this resume line with impact: Helped organise the college fest",
  interview: "How do I answer “What is your biggest weakness?” as a fresher?",
  internship: "Give me a 7-day plan to land my first internship with no experience",
  linkedin: "Write a LinkedIn headline for a final-year B.Com student interested in audit",
  email: "Write a polite follow-up email after an interview with no reply for a week",
};

type Status = "idle" | "loading" | "done" | "limit" | "error";

type TryItBoxProps = {
  /** Where the box sits; reported with usage so each placement can be judged. */
  source: "home" | "agents" | "free";
  className?: string;
};

export function TryItBox({ source, className = "" }: TryItBoxProps) {
  const fieldId = useId();
  const ask = useServerFn(tryAgent);
  const [agentId, setAgentId] = useState<TrialAgentId>("resume");
  const [question, setQuestion] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [reply, setReply] = useState("");
  const choice = CHOICES.find((c) => c.id === agentId) ?? { id: "resume", label: "Resume", placeholder: "Ask a question about your resume" };
  const agent = AGENTS.find((a) => a.id === agentId);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const text = question.trim();
    if (text.length < 3 || status === "loading") return;
    setStatus("loading");
    try {
      const result = await ask({ data: { agentId, question: text } });
      if (result.ok) {
        setReply(result.reply);
        setStatus("done");
        window.__lovableEvents?.track?.("project.try_it_used", { agent_id: agentId, source });
      } else {
        setStatus(result.reason === "limit" ? "limit" : "error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <div id="try" className={`try-box scroll-mt-28 rounded-lg border border-primary/35 bg-card/80 p-5 text-left shadow-[0_40px_90px_-50px_color-mix(in_oklab,var(--color-primary)_80%,transparent)] backdrop-blur sm:p-7 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 font-display text-lg font-bold">
          <Sparkles className="h-4 w-4 text-primary" /> Try a mentor now
        </p>
        <span className="text-xs text-muted-foreground">No sign-in needed for your first answers</span>
      </div>

      <div role="group" aria-label="Choose a mentor" className="mt-4 flex flex-wrap gap-2">
        {CHOICES.map((c) => (
          <Button variant="ghost"
            key={c.id}
            type="button"
            aria-pressed={c.id === agentId}
            onClick={() => { setAgentId(c.id); setStatus("idle"); setReply(""); }}
            className={`h-auto rounded-full border px-4 py-2 text-sm font-semibold transition ${c.id === agentId ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background/60 text-foreground hover:border-primary/50"}`}
          >
            {c.label}
          </Button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-4">
        <label htmlFor={fieldId} className="sr-only">Your question for the {choice.label} mentor</label>
        <textarea
          id={fieldId}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={TRIAL_QUESTION_MAX}
          rows={3}
          placeholder={choice.placeholder}
          className="w-full resize-none rounded-lg border border-border bg-background/70 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-hidden focus:ring-3 focus:ring-primary/25"
        />
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <Button variant="ghost"
            type="button"
            onClick={() => setQuestion(EXAMPLES[agentId] ?? "")}
            className="h-auto min-w-0 justify-start truncate px-0 text-left text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
          >
            Use an example
          </Button>
          <Button variant="ghost"
            type="submit"
            disabled={question.trim().length < 3 || status === "loading"}
            className="h-auto inline-flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading" ? <><Loader2 className="h-4 w-4 animate-spin" /> Thinking…</> : <>Get my answer <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </div>
      </form>

      <div aria-live="polite">
        {status === "done" && (
          <div className="mt-5 rounded-lg border border-border bg-background/60 p-4 sm:p-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{agent?.name ?? "Mentor"}</p>
            <Suspense fallback={<p className="whitespace-pre-wrap text-sm leading-relaxed">{reply}</p>}>
              <ChatMarkdown content={reply} />
            </Suspense>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border/60 pt-4">
              <Link
                to="/auth"
                onClick={() => window.__lovableEvents?.track?.("project.signin_started", { source: `try_${source}` })}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
              >
                Sign in free to keep going <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-xs text-muted-foreground">Upload your resume, save chats and use all 12 mentors.</span>
            </div>
          </div>
        )}
        {status === "limit" && (
          <div className="mt-5 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm">
            <p className="text-foreground">You've used today's free answers. Sign in to keep chatting — it's free, with no limit on mentors.</p>
            <Link
              to="/auth"
              onClick={() => window.__lovableEvents?.track?.("project.signin_started", { source: `try_${source}_limit` })}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Sign in free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
        {status === "error" && (
          <p className="mt-4 text-sm text-destructive">The mentor couldn't answer just now. Please try again in a moment.</p>
        )}
      </div>
    </div>
  );
}
