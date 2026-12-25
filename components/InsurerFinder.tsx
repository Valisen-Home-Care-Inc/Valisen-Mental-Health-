"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import TrackedLink from "@/components/TrackedLink";
import { saveInsurerChoice } from "@/lib/insurerHandoff";
import {
  INSURERS,
  generalInsuranceAnswer,
  insurerAnswer,
  unlistedInsurerAnswer,
} from "@/lib/insuranceProviders";

const UNLISTED = "unlisted";
const DIRECT = INSURERS.filter((insurer) => insurer.status === "active");
const COMMON = DIRECT.filter((insurer) => insurer.priority);
const byName = (a: (typeof INSURERS)[number], b: (typeof INSURERS)[number]) => a.listName.localeCompare(b.listName, "en");
const MORE = DIRECT.filter((insurer) => !insurer.priority).sort(byName);
const OTHERS = INSURERS.filter((insurer) => insurer.status !== "active").sort(byName);

/**
 * A native select on purpose: it works with a keyboard, screen reader or phone
 * as is, and unlike a row of buttons it gives click tracking no insurer name.
 */
export default function InsurerFinder({ bookingHref }: { bookingHref: string }) {
  const [choice, setChoice] = useState("");
  const insurer = INSURERS.find((item) => item.id === choice);
  const answer = insurer
    ? insurerAnswer(insurer)
    : choice === UNLISTED
      ? unlistedInsurerAnswer()
      : generalInsuranceAnswer();

  function choose(value: string) {
    setChoice(value);
    const picked = INSURERS.find((item) => item.id === value);
    try {
      saveInsurerChoice(
        window.sessionStorage,
        picked?.displayName ?? (value === UNLISTED ? "Another insurer" : null),
      );
    } catch {
      // The form still asks for the insurer when browser storage is blocked.
    }
  }

  const rows = [
    { label: "Can I use it here?", text: answer.use },
    { label: "Can Valisen send the claim?", text: answer.claim },
    { label: "Which therapist?", text: answer.therapists },
    { label: "What to do next", text: answer.next },
  ];

  return (
    <div className="overflow-hidden rounded-[28px] border border-black/[0.07] bg-[#E6F2EE]">
      <div className="border-b border-black/[0.07] p-6 sm:p-8">
        <label htmlFor="insurer-finder" className="block text-[15px] font-semibold text-ink">
          Your insurance company
        </label>
        <div className="relative mt-2.5 max-w-[560px]">
          <select
            id="insurer-finder"
            value={choice}
            onChange={(event) => choose(event.target.value)}
            autoComplete="off"
            className="min-h-[52px] w-full cursor-pointer appearance-none rounded-xl border border-black/20 bg-white py-3 pl-4 pr-11 text-[16px] text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 focus-visible:ring-offset-[#E6F2EE]"
          >
            <option value="">Choose your insurer</option>
            <option value={UNLISTED}>My insurer isn&apos;t listed</option>
            <optgroup label="Direct billing: major insurers">
              {COMMON.map((item) => <option key={item.id} value={item.id}>{item.listName}</option>)}
            </optgroup>
            <optgroup label="Direct billing: more plans and administrators">
              {MORE.map((item) => <option key={item.id} value={item.id}>{item.listName}</option>)}
            </optgroup>
            <optgroup label="Claim with our receipt">
              {OTHERS.map((item) => <option key={item.id} value={item.id}>{item.listName}</option>)}
            </optgroup>
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-secondary" aria-hidden="true" />
        </div>
      </div>
      <div className="p-6 sm:p-8">
        <div aria-live="polite" aria-atomic="true">
          <h3 className="font-serif text-[24px] font-medium leading-tight text-ink md:text-[28px]">{answer.headline}</h3>
          <dl className="mt-5">
            {rows.map((row) => (
              <div key={row.label} className="grid gap-1 border-t border-black/[0.08] py-4 md:grid-cols-[210px_1fr] md:gap-6">
                <dt className="text-[14.5px] font-semibold leading-6 text-teal-dark">{row.label}</dt>
                <dd className="max-w-[640px] text-[15px] leading-[1.65] text-ink">{row.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-3 flex flex-col items-start gap-x-6 gap-y-3 sm:flex-row sm:items-center">
          <TrackedLink
            href={bookingHref}
            event="consultation_request_clicked"
            page="sitewide"
            placement="consultation_primary"
            className="btn-primary"
          >
            {answer.ctaLabel}
          </TrackedLink>
          {choice === "canada-life-pshcp" ? (
            <a href="#pshcp" className="py-2 text-[15px] font-semibold text-teal-dark underline underline-offset-2 hover:text-teal">
              See PSHCP limits and costs
            </a>
          ) : (
            <a href="#insurance-therapists" className="py-2 text-[15px] font-semibold text-teal-dark underline underline-offset-2 hover:text-teal">
              Find a therapist who fits your benefits
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
