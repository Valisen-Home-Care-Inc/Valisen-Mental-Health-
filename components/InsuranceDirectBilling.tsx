import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import TrackedLink from "@/components/TrackedLink";
import { DIRECT_BILLING_CONDITIONS, DIRECT_BILLING_PROVIDERS } from "@/lib/insuranceProviders";

const STEPS = [
  { title: "Share your plan details", body: "Tell us your insurer when you book." },
  { title: "We submit the claim", body: "For eligible services, Valisen bills your insurer directly after each session." },
  { title: "You pay any remaining balance", body: "Only the portion your plan doesn’t cover, if any." },
];

/** The well-known insurers by name; the rest are counted and listed on the insurance page. */
const MAJOR = DIRECT_BILLING_PROVIDERS.filter((provider) => provider.priority);
const MORE_COUNT = DIRECT_BILLING_PROVIDERS.length - MAJOR.length;

/**
 * Reusable insurance / direct-billing section. Insurers come from
 * lib/insuranceProviders.ts. Turn one on there, not here.
 */
export default function InsuranceDirectBilling({
  headingLevel = 2,
  showGuideLink = true,
  id = "insurance",
  guide = false,
  bookingHref,
}: {
  headingLevel?: 2 | 3;
  showGuideLink?: boolean;
  id?: string;
  /** Insurance page version: no scroll animation, and the limits are labelled as limits. */
  guide?: boolean;
  /** Adds a booking button to the insurance page version. */
  bookingHref?: string;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <section id={id} className="scroll-mt-24 bg-white py-16 md:py-24" aria-labelledby={`${id}-heading`}>
      <div className="container-v">
        <div data-reveal={guide ? undefined : true} className="grid overflow-hidden rounded-[28px] border border-black/[0.07] bg-[#F4F1EA] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="p-7 sm:p-10 lg:p-12">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal-dark">Insurance &amp; direct billing</p>
            <Heading id={`${id}-heading`} className="mt-3 font-serif text-[34px] font-medium leading-[1.08] text-ink md:text-[46px]">
              Direct billing with Sun&nbsp;Life and TELUS&nbsp;Health.
            </Heading>
            <p className="mt-5 max-w-[560px] text-[16px] leading-7 text-ink-secondary">
              Paying upfront and waiting on reimbursement can be its own barrier to care. We submit eligible claims
              for you, to Sun Life and to the many insurers that use TELUS Health eClaims, including Manulife, Canada
              Life and Desjardins.
            </p>
            <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Insurers with direct billing">
              {MAJOR.map((provider) => (
                <li
                  key={provider.id}
                  className="inline-flex min-h-11 items-center whitespace-nowrap rounded-xl border border-black/[0.1] bg-white px-4 py-2 text-[15px] font-semibold tracking-[-0.01em] text-ink shadow-sm"
                >
                  {provider.logo?.permissionOn ? (
                    <Image
                      src={provider.logo.src}
                      alt={provider.displayName}
                      width={provider.logo.width}
                      height={provider.logo.height}
                      className="h-6 w-auto"
                    />
                  ) : provider.displayName}
                </li>
              ))}
              {MORE_COUNT > 0 ? (
                <li className="inline-flex min-h-11 items-center px-2 text-[15px] font-semibold text-ink-secondary">
                  and {MORE_COUNT} more
                </li>
              ) : null}
            </ul>
            {guide ? <p className="mt-7 text-[14px] font-semibold text-ink">Good to know</p> : null}
            <ul className={guide ? "mt-3 space-y-3" : "mt-7 space-y-3"}>
              {DIRECT_BILLING_CONDITIONS.map((condition) => (
                <li key={condition} className="flex gap-3 text-[13.5px] leading-6 text-ink-secondary">
                  {guide ? (
                    <span className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-ink-secondary" aria-hidden="true" />
                  ) : (
                    <Check size={15} className="mt-1 shrink-0 text-teal" aria-hidden="true" />
                  )}
                  {condition}
                </li>
              ))}
            </ul>
            {bookingHref ? (
              <TrackedLink
                href={bookingHref}
                event="consultation_request_clicked"
                page="sitewide"
                placement="consultation_primary"
                className="btn-primary mt-7"
              >
                Book a free 20-minute consultation
              </TrackedLink>
            ) : null}
            {showGuideLink ? (
              <Link href="/insurance" className="mt-7 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-teal-dark no-underline hover:underline">
                Read the insurance guide
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
          <div className="flex flex-col justify-center bg-[#123F40] p-7 text-white sm:p-10 lg:p-12">
            <ol>
              {STEPS.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[40px_1fr] gap-4 border-b border-white/10 py-5 first:pt-0 last:border-0 last:pb-0">
                  <span className="font-serif text-[26px] leading-none text-teal-light">{index + 1}</span>
                  <div>
                    <p className="text-[16px] font-semibold">{step.title}</p>
                    <p className="mt-1 text-[14px] leading-6 text-white/70">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 rounded-2xl border border-white/15 bg-white/[0.06] p-6">
              <p className="text-[16px] font-semibold">Is your insurer covered?</p>
              <p className="mt-1 text-[14px] leading-6 text-white/70">
                Look yours up to see whether we can bill it for you and which therapists to consider.
              </p>
              <Link
                href={guide ? "#find-your-insurer" : "/insurance#find-your-insurer"}
                className="mt-3 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-teal-light no-underline hover:underline"
              >
                Find your insurer
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
