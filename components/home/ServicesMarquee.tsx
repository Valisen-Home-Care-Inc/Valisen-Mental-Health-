"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";

/**
 * Every item is verified against the current therapist profiles in
 * lib/therapists.ts or the clinic's confirmed access details. Do not add a
 * service here unless a current clinician lists it.
 */
export const MARQUEE_ITEMS = [
  "Individual therapy",
  "Couples therapy",
  "Anxiety",
  "Depression",
  "Trauma",
  "Grief counselling",
  "Stress & burnout",
  "OCD",
  "ADHD",
  "Family therapy",
  "Self-esteem",
  "Life transitions",
  "Islamic counselling",
  "Therapy in Arabic",
  "Therapy in Mandarin",
  "Virtual across Ontario",
  "Sun Life direct billing",
] as const;

function Sparkle() {
  return (
    <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" className="shrink-0 text-gold">
      <path fill="currentColor" d="M8 0c.5 4.2 3.8 7.5 8 8-4.2.5-7.5 3.8-8 8-.5-4.2-3.8-7.5-8-8 4.2-.5 7.5-3.8 8-8Z" />
    </svg>
  );
}

/**
 * Slow, continuous right-to-left band. Pauses on hover, has a pause control
 * (WCAG 2.2.2) and stops entirely for people who prefer reduced motion.
 * Screen readers get the list once; the duplicate copy is hidden.
 */
export default function ServicesMarquee() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      data-marquee
      aria-label="What we help with"
      className="marquee group relative overflow-hidden bg-[#123F40] text-white"
      data-paused={paused ? "true" : undefined}
    >
      <div className="marquee-track flex w-max py-3.5 md:py-[18px]">
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-hidden={copy === 1 ? true : undefined}
            className="flex shrink-0 items-center"
          >
            {MARQUEE_ITEMS.map((item) => (
              <li
                key={item}
                className="flex items-center gap-6 whitespace-nowrap pr-6 text-[11.5px] font-semibold uppercase tracking-[0.17em] text-white/90 md:gap-8 md:pr-8 md:text-[12.5px]"
              >
                <span>{item}</span>
                <Sparkle />
              </li>
            ))}
          </ul>
        ))}
      </div>

      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#123F40] to-transparent md:w-24" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#123F40] via-[#123F40]/90 to-transparent md:w-32" />

      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-pressed={paused}
        aria-label={paused ? "Play the scrolling list of services" : "Pause the scrolling list of services"}
        className="marquee-toggle absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-white/10 text-white/85 transition hover:bg-white/20 hover:text-white md:right-4"
      >
        {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
      </button>
    </section>
  );
}
