import { useEffect, type RefObject } from "react";

const TARGETS = [
  "h2",
  "article > *",
  "section > div > .grid > *",
  ".glass",
  ".glass-strong",
  "[data-reveal]",
].join(",");

/**
 * Eases page blocks in once as they scroll into view, on every page.
 * Only blocks that start below the first screen are touched, so what a visitor sees first
 * is never hidden, and it marks elements with a data attribute that React does not manage.
 */
export function useAutoReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || el.querySelector("[data-no-reveal]")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fold = window.innerHeight;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset["ar"] = "in";
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const marked: HTMLElement[] = [];
    el.querySelectorAll<HTMLElement>(TARGETS).forEach((node, index) => {
      if (node.closest(".reveal, [data-ar], [data-no-ar], .pinned-steps, .mentor-ring, .trophy-viewer")) return;
      if (node.getBoundingClientRect().top < fold) return;
      // Headings glide in from the side, pictures grow in, cards rise; neighbours alternate so a row fans in.
      const from = node.matches("h2") ? "left"
        : node.matches("img, figure, picture") || node.querySelector(":scope > img:first-child") ? "zoom"
        : node.parentElement?.matches(".grid") ? (["up", "left", "right"] as const)[index % 3]!
        : "up";
      node.dataset["arFrom"] = from;
      node.dataset["ar"] = "wait";
      node.style.setProperty("--ar-delay", `${(index % 4) * 70}ms`);
      marked.push(node);
      io.observe(node);
    });
    return () => {
      io.disconnect();
      marked.forEach((node) => { node.dataset["ar"] = "in"; });
    };
  }, [root]);
}
