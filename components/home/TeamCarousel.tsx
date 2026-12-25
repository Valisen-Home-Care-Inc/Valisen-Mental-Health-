"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Therapist } from "@/lib/therapists";

/**
 * The team as a grid on larger screens and a swipeable row on phones. On a
 * phone, everyone's face sits above the cards as a tap target, the next card
 * peeks in, and arrows and a count sit below.
 */
export default function TeamCarousel({
  therapists,
  renderCard,
  gridClassName,
  after,
}: {
  therapists: Therapist[];
  /** `eager` turns true before the row is reached, so photos never load mid-swipe. */
  renderCard: (therapist: Therapist, eager: boolean) => ReactNode;
  gridClassName: string;
  /** Extra grid item for larger screens. */
  after?: ReactNode;
}) {
  const trackRef = useRef<HTMLUListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [eager, setEager] = useState(false);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const load = () => setEager(true);
    // Load every photo once the page itself is done, or sooner if it's close.
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) load(); }, { rootMargin: "1500px 0px" });
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      if (track.scrollLeft < 4) setNudge(true);
    }, { threshold: 0.35 });
    near.observe(track);
    seen.observe(track);
    return () => {
      window.removeEventListener("load", load);
      near.disconnect();
      seen.disconnect();
    };
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    const face = rail?.children[index] as HTMLElement | undefined;
    if (rail && face) rail.scrollTo({ left: face.offsetLeft - rail.clientWidth / 2 + face.clientWidth / 2, behavior: "smooth" });
  }, [index]);

  function cards(): HTMLElement[] {
    return Array.from(trackRef.current?.querySelectorAll<HTMLElement>("[data-team-card]") ?? []);
  }

  function onScroll() {
    const track = trackRef.current;
    if (!track) return;
    const middle = track.scrollLeft + track.clientWidth / 2;
    const distances = cards().map((card) => Math.abs(card.offsetLeft + card.clientWidth / 2 - middle));
    setIndex(distances.indexOf(Math.min(...distances)));
  }

  function goTo(next: number) {
    const track = trackRef.current;
    const card = cards()[next];
    if (!track || !card) return;
    setNudge(false);
    track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2, behavior: "smooth" });
  }

  return (
    <div role="group" aria-label="Our therapists">
      <div ref={railRef} className="no-scrollbar relative -mx-6 mb-4 flex gap-1 overflow-x-auto px-5 pb-1 pt-1 md:hidden">
        {therapists.map((therapist, position) => {
          const current = position === index;
          return (
            <button
              key={therapist.slug}
              type="button"
              onClick={() => goTo(position)}
              aria-label={`Show ${therapist.name}`}
              aria-current={current ? "true" : undefined}
              className="flex min-w-[54px] flex-1 flex-col items-center gap-1.5 rounded-xl py-1"
            >
              <span className={`relative block h-[50px] w-[50px] overflow-hidden rounded-full bg-teal-light transition-shadow duration-200 ${current ? "ring-[3px] ring-teal ring-offset-2 ring-offset-canvas" : ""}`}>
                {therapist.avatar ? (
                  <Image src={therapist.avatar} alt="" fill sizes="56px" loading={eager ? "eager" : "lazy"} className="object-cover" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-[15px] font-semibold text-pine">{therapist.initials}</span>
                )}
              </span>
              <span className={`text-[13px] leading-4 ${current ? "font-semibold text-ink" : "text-ink-secondary"}`}>
                {therapist.name.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      <ul
        ref={trackRef}
        onScroll={onScroll}
        className={`no-scrollbar relative -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-6 pb-2 md:mx-0 md:grid md:gap-6 md:overflow-visible md:p-0 ${gridClassName}`}
      >
        {therapists.map((therapist) => (
          <li key={therapist.slug} data-team-card className={`w-[86%] shrink-0 snap-center snap-always md:w-auto ${nudge ? "team-nudge" : ""}`}>
            {renderCard(therapist, eager)}
          </li>
        ))}
        {after}
      </ul>

      <div className="mt-4 flex items-center justify-between md:hidden">
        <p className="text-[15px] text-ink-secondary" aria-live="polite">
          <span className="font-semibold text-ink">{index + 1} of {therapists.length}</span> therapists
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous therapist" className="grid h-12 w-12 place-items-center rounded-full border border-pine/30 text-pine disabled:opacity-35">
            <ArrowLeft size={19} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => goTo(index + 1)} disabled={index === therapists.length - 1} aria-label="Next therapist" className="grid h-12 w-12 place-items-center rounded-full bg-pine text-white disabled:opacity-35">
            <ArrowRight size={19} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
