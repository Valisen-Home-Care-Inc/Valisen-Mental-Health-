"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { BookPill } from "@/components/site/ui";
import { insurerLogo } from "@/components/site/insurerLogos";
import { usePrivateChoices } from "@/components/site/usePrivateChoices";
import { saveInsurerChoice } from "@/lib/insurerHandoff";
import { INSURERS, insurerAnswer, type Insurer } from "@/lib/insuranceProviders";

const ACTIVE = INSURERS.filter((insurer) => insurer.status === "active");
const OTHERS = INSURERS.filter((insurer) => insurer.status !== "active");
const COMMON = ACTIVE.filter((insurer) => insurer.priority);
const MORE = ACTIVE.filter((insurer) => !insurer.priority).sort((a, b) => a.listName.localeCompare(b.listName, "en"));

const NAMES: Record<string, { name: string; note: string }> = {
  "sun-life": { name: "Sun Life", note: "Billed through Sun Life's own system" },
  "canada-life": { name: "Canada Life", note: "Formerly Great-West Life" },
  "canada-life-pshcp": { name: "Public Service Health Care Plan", note: "Federal public service plan" },
  beneva: { name: "Beneva", note: "Formerly SSQ and La Capitale" },
  "industrial-alliance": { name: "iA Financial Group", note: "Industrial Alliance" },
  equitable: { name: "Equitable", note: "Equitable Life" },
  belairdirect: { name: "belairdirect", note: "Formerly Johnson" },
};

function describe(insurer: Insurer) {
  const known = NAMES[insurer.id];
  const only = insurer.activeDesignations.join();
  const note = insurer.status !== "active"
    ? "Claim it back with our receipt"
    : insurer.paysPatient
      ? "They pay you back, not us"
      : only === "RP"
        ? "Psychotherapists only"
        : only === "RSW"
          ? "Social workers only"
          : (known?.note ?? "");
  return { name: known?.name ?? insurer.displayName, note };
}

const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
const matches = (insurer: Insurer, query: string) =>
  [insurer.name, insurer.listName, insurer.displayName, describe(insurer).name].some((text) => plain(text).includes(query));

function Group({ title, insurers }: { title: string; insurers: readonly Insurer[] }) {
  if (insurers.length === 0) return null;
  return (
    <div className="vs-stack s">
      <h3 className="vs-h3 s">{title}</h3>
      <ul>
        {insurers.map((insurer) => {
          const logo = insurerLogo(insurer.id);
          const { name, note } = describe(insurer);
          return (
            <li key={insurer.id}>
              <button type="button" className="r" data-choice={insurer.id}>
                <span className="lg">{logo ? <Image src={logo.src} alt="" width={logo.width} height={logo.height} sizes="132px" /> : null}</span>
                <span><span className="nn">{name}</span>{note ? <span className="nt">{note}</span> : null}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Search or tap an insurer to see what we can do with it. Taps go through
 * usePrivateChoices, so click tracking never sees which insurer it was.
 */
export default function InsurerFinder({ bookingHref }: { bookingHref: string }) {
  const [query, setQuery] = useState("");
  const [choice, setChoice] = useState<Insurer | null>(null);
  const answerBox = useRef<HTMLDivElement>(null);
  const ref = usePrivateChoices<HTMLDivElement>((id) => {
    if (id === "close") {
      setChoice(null);
      return;
    }
    const insurer = INSURERS.find((item) => item.id === id);
    if (!insurer) return;
    setChoice(insurer);
    try {
      saveInsurerChoice(window.sessionStorage, insurer.displayName);
    } catch {
      // The form still asks for the insurer when browser storage is blocked.
    }
    requestAnimationFrame(() => {
      answerBox.current?.scrollIntoView({ block: "start" });
      answerBox.current?.focus({ preventScroll: true });
    });
  });

  const wanted = plain(query);
  const common = COMMON.filter((insurer) => matches(insurer, wanted));
  const more = MORE.filter((insurer) => matches(insurer, wanted));
  // Insurers we can't bill show up only when someone looks for them.
  const others = wanted.length > 1 ? OTHERS.filter((insurer) => matches(insurer, wanted)) : [];
  const answer = choice ? insurerAnswer(choice) : null;

  return (
    <div className="vs-ins" ref={ref} data-private="true">
      <div className="top">
        <div className="vs-stack s" style={{ gap: 12, maxWidth: 660, flex: "1 1 300px" }}>
          <h2 className="vs-h3">Is your insurer here?</h2>
          <p>If it is, we can send the claim for you, usually through TELUS Health eClaims. What gets paid depends on your own plan. Tap yours to see how it works.</p>
        </div>
        <div style={{ flex: "0 1 380px", width: "100%" }}>
          <label htmlFor="insurer-finder" style={{ display: "block", fontWeight: 600, marginBottom: 8 }}>Type your insurer</label>
          <input id="insurer-finder" type="search" autoComplete="off" className="vs-input" placeholder="Manulife, for example" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
      </div>
      {answer ? (
        <div className="ans" ref={answerBox} tabIndex={-1} aria-live="polite">
          <h3 className="vs-h3">{answer.headline}</h3>
          <p className="vs-p s">{answer.claim}</p>
          <p className="vs-p s"><strong>Which therapist?</strong> {answer.therapists}</p>
          <p className="vs-p s">{answer.next}</p>
          <div className="vs-act">
            <BookPill href={bookingHref}>{answer.ctaLabel}</BookPill>
            <button type="button" className="vs-pill line" data-choice="close">Close</button>
          </div>
        </div>
      ) : null}
      <Group title="Most common" insurers={common} />
      <Group title="Smaller plans and administrators" insurers={more} />
      <Group title="Claim with our receipt" insurers={others} />
      {common.length + more.length + others.length === 0 ? (
        <p className="vs-p" role="status"><strong>We don&apos;t have that one on our list.</strong> You can still see us and claim it back with our receipt. Tell us your insurer when you book and we&apos;ll check.</p>
      ) : null}
      <p style={{ maxWidth: "46em" }}>We don&apos;t bill GreenShield or Medavie Blue Cross directly. With those, or any plan not listed, you pay for the session and claim it back with our official receipt. We aren&apos;t affiliated with these companies.</p>
    </div>
  );
}
