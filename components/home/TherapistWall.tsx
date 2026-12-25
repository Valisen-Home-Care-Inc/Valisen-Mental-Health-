"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import TrackedLink from "@/components/TrackedLink";

export type WallTherapist = {
  slug: string;
  name: string;
  credential: string;
  photo?: string;
  initials: string;
  focus: string;
  languages: string;
  profileUrl: string;
};

/** Past this many people, the wall splits into two shorter rows. */
const MAX_PER_ROW = 8;
const TOUR_MS = 3200;

/**
 * Desktop hero portraits. Everyone shares one row; the open panel shows who
 * they are and the others narrow to make room, so adding a therapist needs no
 * layout change. It introduces each person once, then stops on the first.
 * Hovering, focusing or preferring reduced motion ends the tour.
 */
export default function TherapistWall({ team }: { team: WallTherapist[] }) {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || team.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    let step = 0;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.4 });
    observer.observe(root);
    const timer = window.setInterval(() => {
      if (touched.current || step >= team.length) {
        window.clearInterval(timer);
        return;
      }
      if (!visible || document.hidden) return;
      step += 1;
      setActive(step % team.length);
    }, TOUR_MS);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [team.length]);

  function open(index: number) {
    touched.current = true;
    setActive(index);
  }

  const rowCount = Math.ceil(team.length / MAX_PER_ROW);
  const perRow = Math.ceil(team.length / rowCount);
  const rows = Array.from({ length: rowCount }, (_, row) => team.slice(row * perRow, (row + 1) * perRow));

  return (
    <div ref={rootRef} className="space-y-3" data-therapist-wall>
      {rows.map((row, rowIndex) => (
        <ul key={rowIndex} className={`flex gap-3 ${rowCount > 1 ? "h-[clamp(230px,32vh,290px)]" : "h-[clamp(340px,50vh,460px)]"}`}>
          {row.map((therapist, column) => {
            const index = rowIndex * perRow + column;
            const isOpen = index === active;
            return (
              <li
                key={therapist.slug}
                className="wall-panel hero-rise relative min-w-0 overflow-hidden rounded-[22px] bg-teal-light"
                style={{ flexGrow: isOpen ? 2.7 : 1, animationDelay: `${0.08 + index * 0.07}s` }}
                onMouseEnter={() => open(index)}
                onFocusCapture={() => open(index)}
              >
                <TrackedLink
                  href={therapist.profileUrl}
                  event="therapist_profile_clicked"
                  page="homepage"
                  placement="hero_secondary"
                  ariaLabel={`${therapist.name}, ${therapist.credential}. View profile`}
                  className="absolute inset-0 block text-white focus-visible:!outline-offset-[-5px]"
                >
                  <span className="absolute inset-y-0 left-1/2 block w-[400px] min-w-full -translate-x-1/2">
                    {therapist.photo ? (
                      <Image src={therapist.photo} alt="" fill sizes="400px" className="object-cover" style={{ objectPosition: rowCount > 1 ? "center 24%" : "center top" }} />
                    ) : (
                      <span className="absolute inset-0 grid place-items-center font-serif text-[44px] text-pine">{therapist.initials}</span>
                    )}
                  </span>
                  <span className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-pine-dark via-pine-dark/60 to-transparent ${isOpen ? "h-1/2" : "h-1/3"}`} />
                  <span className={`absolute inset-x-0 bottom-5 truncate px-2 text-center font-serif text-[20px] font-medium transition-opacity duration-300 ${isOpen ? "opacity-0" : "opacity-100"}`}>
                    {therapist.name.split(" ")[0]}
                  </span>
                  <span className={`absolute bottom-5 left-5 block w-[270px] transition-opacity duration-300 ${isOpen ? "opacity-100 delay-200" : "opacity-0"}`}>
                    <span className="block font-serif text-[28px] font-medium leading-tight">{therapist.name}</span>
                    <span className="mt-0.5 block text-[14px] text-white/85">{therapist.credential}</span>
                    <span className={`wall-extra mt-2 block text-[14px] leading-5 text-white/85 ${rowCount > 1 ? "!hidden" : ""}`}>{therapist.focus}</span>
                    <span className={`wall-extra mt-1 block text-[14px] leading-5 text-white/85 ${rowCount > 1 ? "!hidden" : ""}`}>{therapist.languages}</span>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-apricot">
                      View profile <ArrowRight size={15} />
                    </span>
                  </span>
                </TrackedLink>
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
