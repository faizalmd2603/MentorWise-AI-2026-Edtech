import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CheckCircle2, MessageSquareText, Send, Wand2 } from "lucide-react";

const STEPS = [
  { icon: MessageSquareText, title: "Ask in your own words", text: "Type a question or paste a line from your resume. No forms, no setup." },
  { icon: Wand2, title: "Your mentor fixes it", text: "You get a clear answer, a rewritten version and what to change next." },
  { icon: Send, title: "Use it today", text: "Copy it into your resume, your interview notes or your next application." },
];

/**
 * Three steps that stay in place while the page scrolls through them on large screens.
 * Uses sticky positioning, so scrolling stays native; phones and reduced motion get a plain list.
 */
export function PinnedSteps() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const progress = span > 0 ? Math.min(1, Math.max(0, -rect.top / span)) : 0;
      // Hold each card still for half of its stretch, then hand over quickly, so two cards are never half-shown for long.
      const raw = progress * (STEPS.length - 1);
      const whole = Math.min(Math.floor(raw), STEPS.length - 2);
      const position = whole + Math.min(1, Math.max(0, (raw - whole - 0.25) * 2));
      el.style.setProperty("--step", position.toFixed(3));
      setActive(Math.round(position));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={section} id="how" aria-labelledby="how-heading" className="pinned-steps scroll-mt-24">
      <div className="pinned-steps-stage mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-0">
        <div>
          <div className="pill"><span className="h-2 w-2 rounded-full bg-primary" /> How it works</div>
          <h2 id="how-heading" className="mt-4 font-display text-4xl font-bold sm:text-5xl">
            From stuck to sorted <span className="text-muted-foreground">in three steps.</span>
          </h2>
          <ol className="mt-8 space-y-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className={`pinned-step-item flex gap-4 rounded-2xl border p-4 transition-colors duration-500 ${i === active ? "is-active border-primary/50 bg-card" : "border-transparent"}`}>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary"><step.icon className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <span className="block font-display text-lg font-bold">{i + 1}. {step.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="pinned-cards" aria-hidden="true">
          <div className="pinned-card" style={{ "--i": 0 } as CSSProperties}>
            <p className="pinned-card-label">You ask</p>
            <p className="mt-3 rounded-2xl rounded-br-md bg-primary/15 px-4 py-3 text-base">“Rewrite this resume line: Helped organise the college fest.”</p>
            <p className="mt-4 text-xs text-muted-foreground">Example question</p>
          </div>
          <div className="pinned-card" style={{ "--i": 1 } as CSSProperties}>
            <p className="pinned-card-label">Your mentor answers</p>
            <p className="mt-3 text-sm text-muted-foreground line-through">Helped organise the college fest.</p>
            <p className="mt-2 rounded-2xl border border-primary/40 bg-background/60 px-4 py-3 text-base">Co-led a 12-member team to run a college fest for 800+ students, handling vendor booking and the event schedule.</p>
            <p className="mt-4 text-xs text-muted-foreground">Example answer — yours uses your own details</p>
          </div>
          <div className="pinned-card" style={{ "--i": 2 } as CSSProperties}>
            <p className="pinned-card-label">You use it</p>
            <ul className="mt-3 space-y-2.5 text-base">
              {["Paste it into your resume", "Practise the interview answer", "Apply with confidence"].map((line) => (
                <li key={line} className="flex items-center gap-2.5"><CheckCircle2 className="h-5 w-5 shrink-0 text-primary" /> {line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
