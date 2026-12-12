import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowRight, Briefcase, FileText, MessagesSquare, Sparkles } from "lucide-react";

const CARD = "group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-0.5 hover:border-primary/50";

function Body({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">{icon}</span>
      <span className="mt-4 font-display text-lg font-bold">{title}</span>
      <span className="mt-1 text-sm text-muted-foreground">{text}</span>
      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-primary">
        Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
      </span>
    </>
  );
}

/** "What to do next" links shown at the end of pages that used to be dead ends. */
export function NextSteps({ from, title = "What to do next" }: { from: string; title?: string }) {
  return (
    <section aria-labelledby="next-steps-heading" className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6">
      <h2 id="next-steps-heading" className="font-display text-2xl font-bold sm:text-3xl">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">Everything here is free. Pick one and get something done in the next five minutes.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/" hash="try" onClick={() => window.__lovableEvents?.track?.("project.next_step_clicked", { from, to: "try" })} className={CARD}>
          <Body icon={<Sparkles className="h-5 w-5" />} title="Ask a mentor now" text="Get a free answer in seconds. No sign-in needed for your first questions." />
        </Link>
        <Link to="/free/resume-builder" onClick={() => window.__lovableEvents?.track?.("project.next_step_clicked", { from, to: "resume" })} className={CARD}>
          <Body icon={<FileText className="h-5 w-5" />} title="Build your resume" text="A clean, ATS-ready resume for freshers, with a guide beside you." />
        </Link>
        <Link to="/free/mock-interview-practice" onClick={() => window.__lovableEvents?.track?.("project.next_step_clicked", { from, to: "interview" })} className={CARD}>
          <Body icon={<MessagesSquare className="h-5 w-5" />} title="Practise an interview" text="Answer real HR questions and get kind, specific feedback." />
        </Link>
        <Link to="/free/internships-for-students" onClick={() => window.__lovableEvents?.track?.("project.next_step_clicked", { from, to: "internships" })} className={CARD}>
          <Body icon={<Briefcase className="h-5 w-5" />} title="Find an internship" text="Where students in India find genuinely free internships." />
        </Link>
      </div>
    </section>
  );
}
