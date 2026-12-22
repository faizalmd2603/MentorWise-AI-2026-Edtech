import { useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";
import { AGENTS } from "@/lib/agents";

/** A slow, decorative band of mentor names that closes inner pages; it rests still for reduced motion. */
export function MentorRibbon() {
  const [paused, setPaused] = useState(false);
  return (
    <section aria-label="The 12 MentorWise AI mentors" data-paused={paused} className="skills-ribbon mentor-ribbon relative mt-16 overflow-hidden border-y border-primary/25 bg-primary/5 py-4" data-no-ar>
      <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Play mentor ribbon" : "Pause mentor ribbon"} className="ribbon-control absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-card p-2 text-foreground">
        {paused ? <Play aria-hidden="true" className="h-4 w-4" /> : <Pause aria-hidden="true" className="h-4 w-4" />}
      </button>
      <div className="headline-track flex w-max">
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-8 px-4">
            {AGENTS.map((agent) => (
              <span key={agent.id} className="inline-flex items-center gap-8 whitespace-nowrap font-display text-xl font-semibold text-foreground/80 sm:text-2xl">
                <span>{agent.name}</span>
                <Sparkles aria-hidden="true" className="h-4 w-4 text-primary" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
