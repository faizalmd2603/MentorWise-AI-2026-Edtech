import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { TryItBox } from "@/components/TryItBox";
import { NextSteps } from "@/components/NextSteps";

const SITE = "https://mentorwiseai.store";
const TITLE = "Free AI Career Tools for Students — MentorWise AI";
const DESC =
  "Free resume builder, free mock interview practice, free internship search and free online courses for college students and freshers. No payment, no trial, no card.";

const PAGES = [
  {
    to: "/free/resume-builder" as const,
    title: "Free resume builder for students",
    blurb: "Build an ATS-ready resume in minutes with an AI guide beside you. Free forever.",
  },
  {
    to: "/free/mock-interview-practice" as const,
    title: "Free mock interview practice online",
    blurb: "Unlimited STAR-method mock interviews with instant feedback — no booking, no fee.",
  },
  {
    to: "/free/internships-for-students" as const,
    title: "Free internships for college students in India",
    blurb: "Where to find genuinely free internships, LOR programmes and government schemes.",
  },
  {
    to: "/free/online-courses-with-certificates" as const,
    title: "Free online courses with certificates",
    blurb: "Certifications that are actually free — Google, Microsoft Learn, NPTEL, AWS and more.",
  },
  {
    to: "/free/online-safety" as const,
    title: "Free cyber safety tools",
    blurb: "Check a job offer for scam signs, test a suspicious link and see if your password has leaked.",
  },
];

export const Route = createFileRoute("/free/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/free` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/free` }],
  }),
  component: FreeHub,
});

function FreeHub() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-16 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Free tools</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Free AI career tools for college students and freshers
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          MentorWise AI is a free AI career app built in Chennai, India for students. Every tool
          below is free forever — no paid plan, no trial and no card. These pages answer the plain
          questions students ask before they start.
        </p>

        <div className="mt-10 space-y-4">
          {PAGES.map((p) => (
            <Link
              key={p.to}
              to={p.to}
              className="block rounded-2xl border border-border p-6 transition hover:border-primary/50 hover:bg-primary/5"
            >
              <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                {p.title} <ArrowRight className="h-4 w-4 text-primary" />
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{p.blurb}</p>
            </Link>
          ))}
        </div>
        <section className="mt-14 border-t border-border pt-10">
          <h2 className="font-display text-2xl font-bold">What should you start with?</h2>
          <div className="mt-5 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-muted"><tr><th className="p-4">If you need…</th><th className="p-4">Start here</th><th className="p-4">Leave with</th></tr></thead>
              <tbody>
                <tr className="border-t border-border"><td className="p-4">Your first job application</td><td className="p-4">Resume builder</td><td className="p-4">A clear, one-page resume</td></tr>
                <tr className="border-t border-border"><td className="p-4">Confidence before an HR round</td><td className="p-4">Interview mentor</td><td className="p-4">A practised answer and feedback</td></tr>
                <tr className="border-t border-border"><td className="p-4">Experience before graduation</td><td className="p-4">Internship guide</td><td className="p-4">Sources and an application plan</td></tr>
                <tr className="border-t border-border"><td className="p-4">Proof of a new skill</td><td className="p-4">Courses guide</td><td className="p-4">A learning path with verified costs</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">A fresher's first five minutes</h2>
          <p className="mt-3 text-muted-foreground">Suppose you're a final-year B.Com student looking for an audit internship. Start with one real question: “What should I put on my resume when I have no work experience?” The mentor can help you describe coursework, projects and college responsibilities. Then practise explaining one of those examples in an interview.</p>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            {["Use your real course, skills and experience — never invented achievements.", "Ask for one small improvement at a time, then use it in your application.", "Check dates, eligibility and certificate fees on the provider's own website."].map(text => <li key={text} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />{text}</li>)}
          </ul>
          <TryItBox source="free" className="mt-8" />
        </section>
        <section className="mt-12 border-t border-border pt-8">
          <h2 className="font-display text-2xl font-bold">Is it really free?</h2>
          <p className="mt-3 text-muted-foreground">MentorWise AI doesn't charge for these tools. You can try short text answers without an account; sign in free to save your chats, upload documents and continue with a mentor. External internships and course providers have their own terms. A course being free does not always mean its certificate is free.</p>
          <div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold text-primary"><Link to="/compare">Compare career platforms <ArrowRight className="inline h-4 w-4" /></Link><Link to="/faq">Common questions <ArrowRight className="inline h-4 w-4" /></Link></div>
        </section>
      </div>
      <NextSteps from="free" />
    </SiteLayout>
  );
}
