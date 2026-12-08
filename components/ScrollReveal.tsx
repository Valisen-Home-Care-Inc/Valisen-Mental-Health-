"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fades elements marked `data-reveal` up into place as they scroll into view.
 * Content is fully visible in the server HTML: only elements that start below
 * the fold are hidden, and only once this script runs. Anything that reaches
 * the viewport, or is jumped past (anchor links, End key, fast flicks), is
 * shown, so content can never stay hidden. Nothing animates for people who
 * prefer reduced motion.
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pending = new Set<HTMLElement>();
    const reveal = (element: HTMLElement, animate: boolean) => {
      pending.delete(element);
      element.removeAttribute("data-reveal-pending");
      if (animate) element.setAttribute("data-reveal-in", "");
      element.setAttribute("data-revealed", "");
    };

    const fold = () => window.innerHeight * 0.94;
    for (const element of document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])")) {
      if (element.getBoundingClientRect().top < fold()) {
        element.setAttribute("data-revealed", "");
        continue;
      }
      element.setAttribute("data-reveal-pending", "");
      pending.add(element);
    }
    if (pending.size === 0) return;

    let frame = 0;
    const check = () => {
      frame = 0;
      const limit = fold();
      for (const element of pending) {
        const rect = element.getBoundingClientRect();
        if (rect.bottom <= 0) reveal(element, false);
        else if (rect.top < limit) reveal(element, true);
      }
      if (pending.size === 0) stop();
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    const stop = () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();

    return () => {
      stop();
      for (const element of pending) element.removeAttribute("data-reveal-pending");
      pending.clear();
    };
  }, [pathname]);

  return null;
}
