"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import TrackedLink from "@/components/TrackedLink";
import type { FunnelPage } from "@/lib/analytics";
import { getConsultationRequestUrl } from "@/lib/intake";
import type { ConsultationSourceDetail } from "@/lib/consultationCrm";
import type { StripPerson } from "@/components/site/team";

const swipes = (rail: HTMLElement) => getComputedStyle(rail).overflowX === "auto" && rail.scrollWidth > rail.clientWidth + 40;
const offset = (rail: HTMLElement, child: HTMLElement) => child.offsetLeft - rail.offsetLeft;

/**
 * The team as one row of tall photos. On a laptop the one you point at opens;
 * on a phone you swipe. With three people or fewer, everyone is open.
 */
export default function TherapistStrip({
  people,
  page = "sitewide",
  source = "therapist_card",
  service,
  label = "Our therapists",
  book = "Book with",
  view = "profile",
  action,
}: {
  people: StripPerson[];
  page?: FunnelPage;
  source?: ConsultationSourceDetail;
  /** Opens the request form with this kind of therapy already chosen. */
  service?: "couples" | "child-youth";
  label?: string;
  book?: string;
  /** "profile" gives "View Rachel's profile". Anything else is used as is. */
  view?: string;
  /** Replaces booking, for example on the page for referring doctors. */
  action?: { word: string; hrefPrefix: string; hrefSuffix: string };
}) {
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const all = people.length <= 3;

  function pick(index: number) {
    const node = rail.current;
    if (node && swipes(node)) {
      const child = node.children[index] as HTMLElement;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      node.scrollTo({ left: offset(node, child) - (node.clientWidth - child.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
    } else setActive(index);
  }
  function hover(index: number) {
    if (rail.current && !swipes(rail.current) && index !== active) setActive(index);
  }
  function onScroll() {
    const node = rail.current;
    if (!node || !swipes(node)) return;
    const middle = node.scrollLeft + node.clientWidth / 2;
    let best = 0;
    let distance = Infinity;
    Array.from(node.children).forEach((child, index) => {
      const gap = Math.abs(offset(node, child as HTMLElement) + (child as HTMLElement).offsetWidth / 2 - middle);
      if (gap < distance) {
        distance = gap;
        best = index;
      }
    });
    if (best !== active) setActive(best);
  }

  const bookLink = (person: StripPerson) => (
    <TrackedLink
      href={`${getConsultationRequestUrl(person.slug, source)}${service ? `&service=${service}` : ""}`}
      event="consultation_request_clicked"
      page={page}
      placement="therapist_card"
      therapistId={person.slug}
      className="vs-pill ink"
    >
      {book} {person.first}
    </TrackedLink>
  );

  return (
    <>
      <div
        ref={rail}
        onScroll={onScroll}
        role="group"
        aria-label={label}
        className={`vs-rail ${all ? "all" : ""} ${people.length === 1 ? "one" : people.length === 3 ? "three" : ""}`}
        style={{ "--n": people.length } as React.CSSProperties}
      >
        {people.map((person, index) => {
          const on = all || index === active;
          return (
            <div key={person.slug} className={`vs-person ${on ? "on" : ""}`} onMouseEnter={() => hover(index)}>
              <Image src={person.photo} alt={person.name} width={960} height={1200} sizes={all ? "(max-width: 900px) 90vw, 50vw" : "(max-width: 900px) 90vw, 560px"} style={{ objectPosition: person.position }} priority={page === "homepage" && index < 2} />
              {all ? null : (
                <button className="open" type="button" aria-expanded={on} aria-label={`Show ${person.name}`} onClick={() => pick(index)} onFocus={() => hover(index)} />
              )}
              <span className="tag" aria-hidden="true">{person.first}</span>
              <div className="info">
                <div className="nm"><h3>{person.name}</h3><span>{person.fee}</span></div>
                <p className="ti">{person.title}<br />{person.languages}</p>
                <p className="wk">{person.works}</p>
                <div className="two">
                  {action ? (
                    <a className="vs-pill ink" href={`${action.hrefPrefix}${person.slug}${action.hrefSuffix}`} data-referral-event="referral_cta_clicked">{action.word} {person.first}</a>
                  ) : (
                    bookLink(person)
                  )}
                  <Link className="vs-pill line" href={person.href} data-referral-event={action ? "therapist_profile_clicked_from_referrals" : undefined}>{view === "profile" ? `View ${person.first}'s profile` : view}</Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {people.length > 1 ? (
        <div className="vs-faces">
          {people.map((person, index) => (
            <button key={person.slug} type="button" aria-label={`Go to ${person.name}`} aria-pressed={index === active} onClick={() => pick(index)}>
              <Image src={person.avatar} alt="" width={96} height={96} />
            </button>
          ))}
        </div>
      ) : null}
    </>
  );
}
