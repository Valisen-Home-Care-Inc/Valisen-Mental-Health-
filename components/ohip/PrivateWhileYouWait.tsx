import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import {
  CONSULTATION_DURATION_MINUTES,
  THERAPY_PRICE_RANGE,
  getAcceptingTherapists,
  getActiveTherapists,
} from "@/lib/therapists";

/**
 * Optional private-therapy path for people on the OHIP waitlist. Driven by
 * each therapist's `acceptingNewClients` flag, so it disappears on its own if
 * nobody is taking new private clients.
 */
export function privateTherapyAvailability() {
  const accepting = getAcceptingTherapists();
  return { accepting, all: accepting.length > 0 && accepting.length === getActiveTherapists().length };
}

export default function PrivateWhileYouWait() {
  const { accepting, all } = privateTherapyAvailability();
  if (accepting.length === 0) return null;
  const who = all
    ? `All ${accepting.length} of our therapists are`
    : `${accepting.length} of our therapists ${accepting.length === 1 ? "is" : "are"}`;
  const insurers = directBillingProviderNames();

  return (
    <aside
      data-reveal
      aria-labelledby="private-while-waiting-heading"
      className="relative mt-8 overflow-hidden rounded-[26px] bg-[#123F40] text-white shadow-[0_24px_60px_rgba(18,63,64,0.18)]"
    >
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal/30 blur-3xl" />
      <div className="relative grid gap-7 p-6 sm:p-8 md:grid-cols-[1.25fr_0.75fr] md:items-center md:gap-10 md:p-10">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 whitespace-nowrap px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/90 sm:px-3.5 sm:text-[11.5px] sm:tracking-[0.14em]">
            <span className="live-dot h-2 w-2 shrink-0 rounded-full bg-[#4CC38A]" aria-hidden="true" />
            No waitlist for private therapy
          </p>
          <h3 id="private-while-waiting-heading" className="mt-4 font-serif text-[28px] font-medium leading-[1.12] md:text-[34px]">
            Prefer not to wait? Start private therapy now.
          </h3>
          <p className="mt-3 max-w-[560px] text-[15px] leading-7 text-white/75">
            {who} accepting new clients. Private sessions are <span className="whitespace-nowrap">{THERAPY_PRICE_RANGE}</span>, are not covered by OHIP and
            may be covered by your extended health benefits{insurers ? `, with direct billing to ${insurers} for eligible services` : ""}.
            Booking private therapy doesn’t remove you from the OHIP waitlist.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={MATCHING_FORM_URL}
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-white px-6 text-[14.5px] font-semibold text-[#123F40] no-underline shadow-lg transition hover:-translate-y-px"
            >
              <span className="sm:hidden">Book a free consultation</span>
              <span className="hidden sm:inline">Book a free {CONSULTATION_DURATION_MINUTES}-minute consultation</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              href="/therapists"
              className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-white/30 px-6 text-[14.5px] font-semibold text-white no-underline transition hover:bg-white/10"
            >
              Meet the therapists
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3 md:hidden" aria-hidden="true">
          <span className="flex -space-x-3">
            {accepting.map((therapist, index) => (
              <span
                key={therapist.slug}
                className="relative h-10 w-10 overflow-hidden rounded-full bg-teal-xlight ring-2 ring-[#123F40]"
                style={{ zIndex: accepting.length - index }}
              >
                {therapist.avatar ? (
                  <Image src={therapist.avatar} alt="" fill sizes="40px" className="object-cover" />
                ) : null}
              </span>
            ))}
          </span>
          <span className="text-[13px] leading-5 text-white/75">
            {accepting.map((therapist) => therapist.name.split(" ")[0]).join(" · ")}
          </span>
        </div>

        <ul className="hidden flex-col gap-2.5 md:flex" aria-label="Therapists accepting new private clients">
          {accepting.map((therapist) => (
            <li key={therapist.slug} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] py-2 pl-2 pr-4">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-teal-xlight ring-2 ring-white/20">
                {therapist.avatar ? (
                  <Image src={therapist.avatar} alt="" fill sizes="40px" className="object-cover" />
                ) : null}
              </span>
              <span className="min-w-0">
                <span className="block text-[14px] font-semibold leading-5">{therapist.name}</span>
                <span className="block text-[12px] leading-4 text-white/65">{therapist.credentialSummary}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
