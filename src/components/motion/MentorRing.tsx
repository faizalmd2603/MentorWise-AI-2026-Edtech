import { useEffect, useRef } from "react";
import { AGENTS } from "@/lib/agents";
import { agentIcon } from "@/lib/agent-icons";

const LABELS: Record<string, string> = {
  core: "Career guide",
  resume: "Resume",
  interview: "Interview",
  linkedin: "LinkedIn",
  internship: "Internships",
  courses: "Courses",
  projects: "Projects",
  exam: "Exams",
  email: "Email",
  humaniser: "Humaniser",
  instagram: "Social media",
  mentor: "1-on-1 mentor",
};

const DEFAULT_RADIUS = 150;

/** Places one tile on the orbit. Depth is drawn with scale, fade and stacking, never real z-depth. */
function place(index: number, count: number, turn: number, radius: number) {
  const angle = (index / count) * Math.PI * 2 + turn;
  const depth = Math.cos(angle); // 1 = nearest, -1 = farthest
  const x = Math.sin(angle) * radius;
  // Seen slightly from above: near tiles pass below the centre, far tiles above it.
  const y = depth * radius * 0.55;
  const scale = (0.6 + (depth + 1) * 0.22) * (radius < 180 ? 0.8 : 1);
  return {
    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
    opacity: (0.28 + (depth + 1) * 0.36).toFixed(2),
    zIndex: String(Math.round((depth + 1) * 50)),
  };
}

/**
 * The twelve mentors as tiles orbiting in depth. Decorative: the mentor list below carries the links.
 * It drifts on its own, turns further as the page scrolls, and stands still for reduced motion.
 */
export function MentorRing({ className = "" }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = false;
    let radius = DEFAULT_RADIUS;
    const started = performance.now();

    const draw = (now: number) => {
      const turn = still ? 0 : ((now - started) / 1000) * 0.22 + window.scrollY * 0.0035;
      tiles.current.forEach((tile, i) => {
        if (!tile) return;
        const p = place(i, AGENTS.length, turn, radius);
        tile.style.transform = p.transform;
        tile.style.opacity = p.opacity;
        tile.style.zIndex = p.zIndex;
      });
    };
    const loop = (now: number) => {
      draw(now);
      frame = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    const measure = () => {
      radius = Math.min(el.clientWidth * 0.4, 230);
      draw(performance.now());
    };
    measure();
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible && !frame && !still) frame = requestAnimationFrame(loop);
    });
    io.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      io.disconnect();
      window.removeEventListener("resize", measure);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={stage} aria-hidden="true" className={`mentor-ring ${className}`}>
      <div className="mentor-ring-core">
        <span className="font-display text-5xl font-extrabold leading-none text-primary sm:text-6xl">12</span>
        <span className="mt-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">AI mentors</span>
      </div>
      {AGENTS.map((agent, i) => {
        const Icon = agentIcon(agent.icon);
        const p = place(i, AGENTS.length, 0, DEFAULT_RADIUS);
        return (
          <div
            key={agent.id}
            ref={(node) => { tiles.current[i] = node; }}
            className="mentor-ring-tile"
            style={{ transform: p.transform, opacity: Number(p.opacity), zIndex: Number(p.zIndex) }}
          >
            <Icon className="h-5 w-5 text-primary" />
            <span>{LABELS[agent.id] ?? agent.name}</span>
          </div>
        );
      })}
    </div>
  );
}
