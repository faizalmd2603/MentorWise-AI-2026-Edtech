import { useEffect, useRef, type RefObject } from "react";

/**
 * Shared scroll motion for every page: a progress line under the top bar and
 * two soft depth layers that drift at different speeds. One scroll listener,
 * transforms only, and nothing moves for visitors who ask for reduced motion.
 */
export function PageMotion({ main }: { main: RefObject<HTMLElement | null> }) {
  const bar = useRef<HTMLDivElement>(null);
  const near = useRef<HTMLDivElement>(null);
  const far = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The first block of a page drifts away as it is scrolled past, unless it is a tall working area.
    const first = main.current?.querySelector<HTMLElement>(":scope > section:first-child, :scope > div:first-child > section:first-child");
    if (first && !still && first.offsetHeight < window.innerHeight * 1.15) first.dataset["heroExit"] = "";
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
      if (still) return;
      if (near.current) near.current.style.transform = `translate3d(0, ${(-y * 0.18).toFixed(1)}px, 0)`;
      if (far.current) far.current.style.transform = `translate3d(0, ${(-y * 0.07).toFixed(1)}px, 0)`;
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
  }, [main]);

  return (
    <>
      <div aria-hidden="true" className="page-progress"><div ref={bar} className="page-progress-fill" /></div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div ref={far} className="page-depth page-depth-far" />
        <div ref={near} className="page-depth page-depth-near" />
      </div>
    </>
  );
}
