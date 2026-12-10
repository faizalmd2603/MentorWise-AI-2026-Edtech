import { useEffect, useRef, useState } from "react";

export type RailStop = { id: string; label: string };

/** Side rail on wide screens showing where the visitor is in a long page. */
export function ScrollRail({ stops }: { stops: RailStop[] }) {
  const [active, setActive] = useState(stops[0]?.id ?? "");
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const nodes = stops.map((s) => document.getElementById(s.id)).filter((n): n is HTMLElement => !!n);
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    nodes.forEach((n) => io.observe(n));
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (fill.current) fill.current.style.transform = `scaleY(${max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [stops]);

  return (
    <nav aria-label="On this page" className="scroll-rail">
      <span className="scroll-rail-track"><span ref={fill} className="scroll-rail-fill" /></span>
      <ul>
        {stops.map((stop) => (
          <li key={stop.id}>
            <a href={`#${stop.id}`} aria-current={stop.id === active ? "location" : undefined} className={stop.id === active ? "is-active" : ""}>
              <span className="scroll-rail-dot" />
              <span className="scroll-rail-label">{stop.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
