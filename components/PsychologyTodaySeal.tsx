"use client";

import { useEffect, useRef, useState } from "react";

/** The seal belongs to one therapist's Psychology Today profile, so it always shows with their name. */
const PROFILE_ID = "1903244";
const THERAPIST = "Rachel Chen, RP";
const PROFILE_URL = `https://www.psychologytoday.com/profile/${PROFILE_ID}`;
const SEAL_URL = `https://www.psychologytoday.com/api/verified-seal/seals/14/profile/${PROFILE_ID}?callback=sxcallback`;

type SealResponse = { image?: { content?: string } };
type SealWindow = Window & { sxcallback?: (response: SealResponse) => void };

let loadedSeal: string | null = null;

/**
 * Psychology Today's verified seal. Their own snippet only runs on a full page
 * load, so it vanishes when a visitor moves between pages. This asks the same
 * address for the seal once the footer is close to view. If it doesn't load,
 * the plain text link stays.
 */
export default function PsychologyTodaySeal() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [seal, setSeal] = useState<string | null>(null);

  useEffect(() => {
    const link = linkRef.current;
    if (!link || typeof IntersectionObserver === "undefined") return;
    let active = true;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      if (loadedSeal) {
        setSeal(loadedSeal);
        return;
      }
      (window as SealWindow).sxcallback = (response) => {
        const content = response?.image?.content;
        if (!content || !/^[A-Za-z0-9+/=]+$/.test(content)) return;
        loadedSeal = content;
        if (active) setSeal(content);
      };
      const script = document.createElement("script");
      script.src = SEAL_URL;
      script.async = true;
      script.onload = script.onerror = () => script.remove();
      document.body.appendChild(script);
    }, { rootMargin: "300px" });
    observer.observe(link);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, []);

  return (
    <div className="mt-10 flex flex-col items-start gap-x-4 gap-y-1 sm:flex-row sm:items-center">
      <a
        ref={linkRef}
        href={PROFILE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${THERAPIST}, verified by Psychology Today (opens in a new tab)`}
        className="-ml-1 flex h-[60px] w-[186px] shrink-0 items-center rounded-full bg-no-repeat pl-1 text-[13px] font-semibold text-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-light"
        style={seal ? { backgroundImage: `url("data:image/svg+xml;base64,${seal}")` } : undefined}
      >
        {seal ? null : "Verified by Psychology Today"}
      </a>
      <span className="text-[13px] leading-5 text-white/65">{THERAPIST}</span>
    </div>
  );
}
