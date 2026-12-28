import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { SafetyTools } from "@/components/SafetyTools";
import { NextSteps } from "@/components/NextSteps";
import { faqJsonLd, type Faq } from "@/components/AnswerPage";

const SITE = "https://mentorwiseai.store";
const TITLE = "Free Cyber Safety Tools: Fake Job Offer & Link Checker — MentorWise AI";
const DESC =
  "Free online safety tools for students and freshers: check a job offer for scam signs, test a suspicious link, see if your password has leaked and generate a strong one. No sign-in.";

const FAQS: Faq[] = [
  { q: "How do I know if a job offer is fake?", a: "The clearest sign is a request for money: a registration, training, laptop or security fee. Genuine employers never charge you to be hired. Other signs are being selected without an interview, pressure to act within hours, hiring only over WhatsApp or Telegram, a free personal email address, and requests for an OTP, PIN or bank details." },
  { q: "Is it safe to type my password into the password checker?", a: "The strength check runs entirely on your device. For the leak check, your browser scrambles the password into a fingerprint and sends only its first 5 characters to the public Have I Been Pwned list, which returns many possible matches; the comparison finishes on your device. The password itself is never sent or stored." },
  { q: "Does the link checker open the link?", a: "No. It only reads the address as text on your device and looks for tricks such as a brand name on someone else's site, look-alike letters, bare number addresses and short links. It cannot confirm that a site is safe, only point out warning signs." },
  { q: "What should I do if I already paid a scammer in India?", a: "Call the national cyber crime helpline 1930 as soon as possible and file a complaint at cybercrime.gov.in. Tell your bank immediately so it can try to hold the transfer, and keep screenshots of the messages, numbers and payment details." },
  { q: "Are these tools free?", a: "Yes. All four tools are free and work without an account. The optional AI second opinion on a job offer shares the same small daily allowance as the free mentor answers." },
];

const HABITS = [
  "Turn on two-step sign-in for your email first. Whoever controls your email can reset every other account.",
  "Use a different password for every account, kept in a password manager.",
  "Never share an OTP, PIN or CVV with anyone, including someone claiming to be from a bank, a courier or HR.",
  "Open job portals by typing the address yourself, not from a link in a message.",
  "Check the company's official careers page and email domain before you send any documents.",
  "Keep your phone and browser updated; updates close the gaps attackers use.",
  "On shared or college computers, sign out and never save passwords.",
];

export const Route = createFileRoute("/free/online-safety")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE}/free/online-safety` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: `${SITE}/free/online-safety` }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(faqJsonLd(FAQS)) }],
  }),
  component: Page,
});

function Page() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-16 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Free tools · Stay safe online</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Free cyber safety tools for students and job seekers</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Fake job offers, phishing links and leaked passwords are the attacks students meet most. Check a message, a link or a password here in seconds. No sign-in, and your passwords and links never leave your device.
        </p>
        <nav aria-label="Safety tools" className="mt-6 flex flex-wrap gap-2 text-sm font-semibold">
          {[["#offer", "Job offer checker"], ["#link", "Link checker"], ["#password", "Password check"], ["#generator", "Password generator"]].map(([href, label]) => (
            <a key={href} href={href} className="rounded-full border border-border px-4 py-2 text-foreground transition hover:border-primary/60 hover:text-primary">{label}</a>
          ))}
        </nav>

        <div className="mt-10"><SafetyTools /></div>

        <section className="mt-14 border-t border-border pt-10">
          <h2 className="font-display text-2xl font-bold">Seven habits that stop most attacks</h2>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground sm:text-base">
            {HABITS.map((h) => <li key={h} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{h}</li>)}
          </ul>
        </section>

        <section className="mt-12 rounded-2xl border border-primary/30 bg-primary/5 p-6">
          <h2 className="font-display text-2xl font-bold">Already paid or shared details?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            In India, call the national cyber crime helpline <a href="tel:1930" className="font-semibold text-primary underline underline-offset-4">1930</a> straight away and file a complaint at{" "}
            <a href="https://cybercrime.gov.in" rel="noopener noreferrer" target="_blank" className="font-semibold text-primary underline underline-offset-4">cybercrime.gov.in</a>. Tell your bank at once, change the password of any account involved, and keep screenshots of the messages and payment details.
          </p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Common questions</h2>
          <dl className="mt-5 space-y-6">
            {FAQS.map((f) => (
              <div key={f.q}>
                <dt className="font-semibold text-foreground">{f.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <NextSteps from="online-safety" />
    </SiteLayout>
  );
}
