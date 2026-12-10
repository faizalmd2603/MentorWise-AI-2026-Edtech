import { useRef, type PointerEvent, type ReactNode } from "react";

type TiltProps = { children: ReactNode; className?: string; /** maximum lean in degrees */ max?: number };

/** Leans its content toward the pointer. Does nothing for touch input or reduced motion. */
export function Tilt({ children, className = "", max = 7 }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  function move(event: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--tilt-ry", `${(x * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--tilt-rx", `${(-y * max * 2).toFixed(2)}deg`);
    el.style.setProperty("--tilt-lift", "-6px");
  }

  function rest() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--tilt-ry", "0deg");
    el.style.setProperty("--tilt-rx", "0deg");
    el.style.setProperty("--tilt-lift", "0px");
  }

  return (
    <div ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={rest}>
      {children}
    </div>
  );
}
