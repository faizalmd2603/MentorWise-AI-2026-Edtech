import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import face from "@/assets/gra-trophy-face.webp.asset.json";
import globe from "@/assets/gra-trophy-globe.webp.asset.json";

const START_ANGLE = -24;
const DRAG_DEG_PER_PX = 0.55;

function sideName(angle: number) {
  const quarter = ((Math.round(angle / 90) % 4) + 4) % 4;
  return ["Front view", "Right side view", "Back view", "Left side view"][quarter] ?? "Front view";
}

/** A crystal block the visitor can turn by dragging, swiping, scrolling sideways or with the arrows. */
export function TrophyViewer() {
  const viewerRef = useRef<HTMLDivElement>(null);
  const motion = useRef({ angle: START_ANGLE, velocity: 0, target: null as number | null, dragging: false, lastX: 0, lastTime: 0, frame: 0, frameTime: 0 });
  const [view, setView] = useState(sideName(START_ANGLE));
  const [angleNow, setAngleNow] = useState(360 + START_ANGLE);

  const paint = useCallback(() => {
    const el = viewerRef.current;
    if (!el) return;
    const { angle } = motion.current;
    const width = el.querySelector<HTMLElement>(".trophy-box")?.offsetWidth ?? 0;
    // Follow the engraved rings through a turn, then return to center on the plain sides.
    const globeShift = Math.sin((angle * Math.PI) / 90) * width * 0.4;
    el.style.setProperty("--trophy-angle", `${angle.toFixed(2)}deg`);
    el.style.setProperty("--trophy-globe-shift", `${globeShift.toFixed(2)}px`);
  }, []);

  const settle = useCallback(() => {
    const { angle } = motion.current;
    setView(sideName(angle));
    setAngleNow(Math.round(((angle % 360) + 360) % 360));
  }, []);

  const run = useCallback(() => {
    const m = motion.current;
    if (m.frame) return;
    m.frameTime = 0;
    const step = (time: number) => {
      const dt = m.frameTime ? Math.min(time - m.frameTime, 48) : 16;
      m.frameTime = time;
      let active = m.dragging;
      if (m.target !== null) {
        const gap = m.target - m.angle;
        if (Math.abs(gap) < 0.15) {
          m.angle = m.target;
          m.target = null;
        } else {
          m.angle += gap * Math.min(1, dt * 0.009);
          active = true;
        }
      } else if (!m.dragging && Math.abs(m.velocity) > 0.004) {
        m.angle += m.velocity * dt;
        m.velocity *= Math.pow(0.95, dt / 16);
        active = true;
      }
      paint();
      if (active) {
        m.frame = requestAnimationFrame(step);
      } else {
        m.frame = 0;
        m.velocity = 0;
        settle();
      }
    };
    m.frame = requestAnimationFrame(step);
  }, [paint, settle]);

  const turnTo = useCallback((target: number) => {
    const m = motion.current;
    m.velocity = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      m.angle = target;
      m.target = null;
      paint();
      settle();
      return;
    }
    m.target = target;
    run();
  }, [paint, run, settle]);

  const turnQuarter = useCallback((direction: 1 | -1) => {
    const m = motion.current;
    turnTo((m.target ?? m.angle) + direction * 90);
  }, [turnTo]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    paint();
    // Sideways scrolling turns the trophy; up-and-down scrolling still moves the page.
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const m = motion.current;
      m.target = null;
      m.velocity = 0;
      m.angle -= event.deltaX * 0.35;
      paint();
      settle();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      cancelAnimationFrame(motion.current.frame);
      motion.current.frame = 0;
    };
  }, [paint, settle]);

  const endDrag = () => {
    const m = motion.current;
    if (!m.dragging) return;
    m.dragging = false;
    if (performance.now() - m.lastTime > 80 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) m.velocity = 0;
    viewerRef.current?.removeAttribute("data-dragging");
    run();
  };

  return (
    <div className="flex flex-col items-center">
      <div
        ref={viewerRef}
        className="trophy-viewer"
        role="slider"
        tabIndex={0}
        aria-label="Rotate the MentorWise AI crystal trophy"
        aria-valuemin={0}
        aria-valuemax={359}
        aria-valuenow={angleNow}
        aria-valuetext={view}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          const m = motion.current;
          m.dragging = true;
          m.target = null;
          m.velocity = 0;
          m.lastX = event.clientX;
          m.lastTime = performance.now();
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.setAttribute("data-dragging", "");
        }}
        onPointerMove={(event) => {
          const m = motion.current;
          if (!m.dragging) return;
          const now = performance.now();
          const delta = (event.clientX - m.lastX) * DRAG_DEG_PER_PX;
          const elapsed = Math.max(now - m.lastTime, 1);
          m.velocity = Math.max(-1.2, Math.min(1.2, 0.6 * m.velocity + 0.4 * (delta / elapsed)));
          m.angle += delta;
          m.lastX = event.clientX;
          m.lastTime = now;
          paint();
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") turnTo((motion.current.target ?? motion.current.angle) - 30);
          else if (event.key === "ArrowRight") turnTo((motion.current.target ?? motion.current.angle) + 30);
          else if (event.key === "Home") turnTo(Math.round(motion.current.angle / 360) * 360);
          else return;
          event.preventDefault();
        }}
      >
        <div className="trophy-box" aria-hidden>
          <div className="trophy-face trophy-face-front">
            <img src={face.url} alt="" width={672} height={2001} loading="lazy" draggable={false} />
          </div>
          <div className="trophy-face trophy-face-back">
            <img src={face.url} alt="" width={672} height={2001} loading="lazy" draggable={false} />
          </div>
          <div className="trophy-face trophy-face-side trophy-face-right" />
          <div className="trophy-face trophy-face-side trophy-face-left" />
        </div>
        <img className="trophy-globe" src={globe.url} alt="" width={560} height={560} loading="lazy" draggable={false} aria-hidden />
      </div>

      <div aria-hidden className="award-plinth h-5 w-56 max-w-full" />

      <div className="mt-4 flex items-center gap-3">
        <button type="button" onClick={() => turnQuarter(-1)} aria-label="Turn trophy to the left" className="trophy-turn">
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </button>
        <p className="min-w-28 text-center text-xs font-medium text-muted-foreground" aria-live="polite">{view}</p>
        <button type="button" onClick={() => turnQuarter(1)} aria-label="Turn trophy to the right" className="trophy-turn">
          <ChevronRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-muted-foreground">Drag or swipe to turn the trophy</p>
    </div>
  );
}
