import { Trophy } from "lucide-react";
import { TrophyViewer } from "@/components/TrophyViewer";
import winner from "@/assets/gra-winner-4k.webp.asset.json";

export function AwardShowcase() {
  return (
    <section aria-labelledby="award-heading" className="award-showcase border-y border-primary/20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_.8fr_1fr] lg:gap-12">
          <div className="min-w-0">
            <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-primary">
              <Trophy className="h-4 w-4" aria-hidden /> A milestone worth celebrating
            </div>
            <p className="mb-3 font-display text-6xl font-semibold text-primary">2026</p>
            <h2 id="award-heading" className="font-display text-3xl leading-tight sm:text-4xl">
              Global Recognition Awards <span className="block text-primary">Winner.</span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
              MentorWise AI celebrates its 2026 winner title — a moment we share with our learners, mentors and community.
            </p>
          </div>

          <figure className="award-trophy-stage relative mx-auto flex w-full max-w-xs flex-col items-center">
            <TrophyViewer />
            <figcaption className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
              MentorWise AI · Winner 2026<br />Personalized trophy illustration
            </figcaption>
          </figure>

          <figure className="mx-auto w-full max-w-[310px]">
            <div className="award-winner-frame overflow-hidden rounded-lg border border-primary/40 p-2">
              <img src={winner.url} alt="2026 Global Recognition Award winner title card supplied by MentorWise AI" width={4096} height={4096} loading="lazy" className="h-auto w-full rounded-sm object-contain" />
            </div>
            <figcaption className="mt-4 text-center text-sm text-muted-foreground">2026 winner title card</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}