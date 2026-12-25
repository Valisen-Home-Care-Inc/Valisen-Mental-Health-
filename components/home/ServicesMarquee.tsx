import { directBillingShortLabel } from "@/lib/insuranceProviders";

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
  "Children 6+ & teens",
  "Self-esteem",
  "Life transitions",
  "Islamic counselling",
  "Therapy in Arabic",
  "Therapy in Mandarin",
  "Therapy in French",
  "Virtual across Ontario",
  directBillingShortLabel(),
] as const;

function Sparkle() {
  return (
    <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" className="shrink-0 text-gold">
      <path fill="currentColor" d="M8 0c.5 4.2 3.8 7.5 8 8-4.2.5-7.5 3.8-8 8-.5-4.2-3.8-7.5-8-8 4.2-.5 7.5-3.8 8-8Z" />
    </svg>
  );
}

/**
 * Slow, continuous right-to-left band (clinic decision: no pause control or
 * hover pause). It stops entirely for people who prefer reduced motion.
 * Screen readers get the list once; the duplicate copy is hidden.
 */
export default function ServicesMarquee() {
  return (
    <section
      data-marquee
      aria-label="What we help with"
      className="marquee relative overflow-hidden bg-[#123F40] text-white"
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
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#123F40] to-transparent md:w-24" />
    </section>
  );
}
