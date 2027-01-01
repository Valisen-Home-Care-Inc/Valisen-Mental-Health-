"use client";

import { useEffect, useRef } from "react";

/**
 * Taps inside the quiz, cost check and insurer list never reach page-wide
 * click tracking, because the button text itself can say something about a
 * visitor's health or insurance. Buttons carry data-choice; everything else
 * (links, for example) behaves normally.
 */
export function usePrivateChoices<T extends HTMLElement>(onChoice: (value: string) => void) {
  const ref = useRef<T>(null);
  const handler = useRef(onChoice);
  useEffect(() => {
    handler.current = onChoice;
  });
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const click = (event: MouseEvent) => {
      const button = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-choice]") : null;
      if (!button || !node.contains(button)) return;
      event.stopPropagation();
      handler.current(button.dataset.choice ?? "");
    };
    node.addEventListener("click", click);
    return () => node.removeEventListener("click", click);
  }, []);
  return ref;
}
