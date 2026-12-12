import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { ArrowRight } from "lucide-react";
import { NextSteps } from "@/components/NextSteps";

const SITE = "https://mentorwiseai.store";
const TITLE = "MentorWise AI Comparisons: Free Alternatives for Students";
const DESC =
  "Honest comparisons of free career platforms for Indian students and freshers — MentorWise AI vs Internshala, Unstop alternatives and PrepInsta alternatives.";

const PAGES = [
  {
    to: "/compare/unstop-alternatives" as const,
    title: "Unstop alternatives for free internship discovery",
    blurb:
      "Where to find free internships, hackathons and fresher opportunities beyond Unstop — with what each platform actually charges.",
  },
  {
    to: "/compare/internshala-vs-mentorwise-ai" as const,
    title: "Internshala vs AI career platforms for freshers",
    blurb:
      "Internship marketplace or AI career coach? A straight comparison of what each one does for a fresher's first job.",
  },
  {
    to: "/compare/prepinsta-alternatives" as const,
    title: "Alternatives to PrepInsta for interview prep",
    blurb:
      "Free ways to prepare for aptitude rounds, coding tests and HR interviews without paying for a prep subscription.",
  },
];

export const Route = createFileRoute("/compare/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/compare` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/compare` }],
  }),
  component: ComparePage,
});

function ComparePage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-16 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Comparisons</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Free career platform comparisons for students
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          MentorWise AI is a free AI career platform for Indian college students and freshers. These
          pages answer the questions students actually ask before choosing a platform — with practical differences and no affiliate links. Provider prices and policies can change; check their own websites before paying.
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
          <h2 className="font-display text-2xl font-bold">A marketplace isn't the same as a mentor</h2>
          <p className="mt-3 text-muted-foreground">A job marketplace helps you find openings and submit applications. A career mentor helps you prepare the application and practise explaining your experience. You may need both — the best choice depends on what you are trying to do today, not on which platform has the longest feature list.</p>
          <div className="mt-6 overflow-x-auto rounded-lg border border-border">
            <table className="w-full min-w-[580px] text-left text-sm">
              <thead className="bg-muted"><tr><th className="p-4">Need</th><th className="p-4">Use a marketplace</th><th className="p-4">Use MentorWise AI</th></tr></thead>
              <tbody>
                <tr className="border-t border-border"><td className="p-4">Find an opening</td><td className="p-4">Browse live employer listings</td><td className="p-4">Plan your search and check sources</td></tr>
                <tr className="border-t border-border"><td className="p-4">Improve a resume</td><td className="p-4">Check any included tools and fees</td><td className="p-4">Rewrite, review and build for free</td></tr>
                <tr className="border-t border-border"><td className="p-4">Practise an HR interview</td><td className="p-4">Check available training or services</td><td className="p-4">Ask questions and receive AI feedback</td></tr>
                <tr className="border-t border-border"><td className="p-4">Get hired</td><td className="p-4">The employer makes the decision</td><td className="p-4">No job or interview guarantee</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold">Example: applying for a finance internship</h2>
          <p className="mt-3 text-muted-foreground">Find three relevant listings on a marketplace. Note the required skills, location and eligibility. Ask the resume mentor to help describe the Excel project you actually completed. Practise an answer about that project with the interview mentor, then apply on the employer's or marketplace's site. Don't claim skills you haven't used.</p>
          <div className="mt-5 flex flex-wrap gap-5 text-sm font-semibold text-primary"><Link to="/free/resume-builder">Build your resume <ArrowRight className="inline h-4 w-4" /></Link><Link to="/free/internships-for-students">Find internship sources <ArrowRight className="inline h-4 w-4" /></Link></div>
        </section>
        <section className="mt-10 border-t border-border pt-8">
          <h2 className="font-display text-2xl font-bold">Before you pay for a course or programme</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground"><li>Check whether access, assessments and the certificate are all included.</li><li>Read the refund policy and any conditions attached to placement claims.</li><li>Verify employer identity and never pay an upfront fee to get an internship.</li><li>Try the free options first, then decide whether you need a paid service.</li></ul>
        </section>
      </div>
      <NextSteps from="compare" />
    </SiteLayout>
  );
}
