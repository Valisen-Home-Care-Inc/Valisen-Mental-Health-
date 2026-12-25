import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TrackedLink from "@/components/TrackedLink";
import { DIRECT_BILLING_CONDITIONS, DIRECT_BILLING_PROVIDERS, directBillingProviderNames } from "@/lib/insuranceProviders";

const STEPS = [
  { title: "Tell us your insurer", body: "Share it when you book your free call." },
  { title: "We send the claim", body: "For eligible services, we bill your insurer after each session." },
  { title: "You pay what’s left", body: "Only the part your plan doesn’t cover, if any." },
];

/** "Canada Life" already covers the federal plan it runs, so it isn't a second tile. */
const FEATURED = DIRECT_BILLING_PROVIDERS.filter(
  (provider) => provider.priority && provider.id !== "canada-life-pshcp",
);
const MORE_COUNT = DIRECT_BILLING_PROVIDERS.length - FEATURED.length;

/**
 * Reusable insurance / direct-billing section. Insurers come from
 * lib/insuranceProviders.ts. Turn one on or off there, not here.
 */
export default function InsuranceDirectBilling({
  headingLevel = 2,
  id = "insurance",
  guide = false,
  bookingHref,
}: {
  headingLevel?: 2 | 3;
  id?: string;
  /** Insurance page version: no scroll animation, and links stay on the page. */
  guide?: boolean;
  /** Adds a booking button to the insurance page version. */
  bookingHref?: string;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const finderHref = guide ? "#find-your-insurer" : "/insurance#find-your-insurer";
  return (
    <section id={id} className="scroll-mt-24 bg-white py-16 md:py-24" aria-labelledby={`${id}-heading`}>
      <div className="container-v">
        <div data-reveal={guide ? undefined : true} className="overflow-hidden rounded-[28px] bg-pine text-white">
          <div className="grid gap-x-16 gap-y-5 p-7 sm:p-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:p-14 lg:pb-10">
            <Heading id={`${id}-heading`} className="max-w-[560px] font-serif text-[34px] font-medium leading-[1.06] tracking-[-0.02em] md:text-[50px]">
              Use your benefits. We&apos;ll bill your insurer.
            </Heading>
            <p className="max-w-[520px] text-[16px] leading-7 text-white/80">
              Valisen offers direct billing with {directBillingProviderNames()}. We send eligible claims for you, so you
              don&apos;t have to pay the full fee and wait to be reimbursed.
            </p>
          </div>

          <ul className="grid grid-cols-2 gap-2.5 px-7 sm:px-10 lg:grid-cols-4 lg:px-14" aria-label="Insurers with direct billing">
            {FEATURED.map((provider) => (
              <li
                key={provider.id}
                className="flex min-h-[64px] items-center justify-center rounded-2xl bg-white px-3 py-3 text-center text-[15px] font-semibold leading-5 text-pine sm:min-h-[76px] sm:text-[17px]"
              >
                {provider.logo?.permissionOn ? (
                  <Image src={provider.logo.src} alt={provider.displayName} width={provider.logo.width} height={provider.logo.height} className="h-7 w-auto" />
                ) : provider.displayName}
              </li>
            ))}
            {MORE_COUNT > 0 ? (
              <li className="col-span-full lg:col-span-2">
                <Link
                  href={finderHref}
                  className="flex min-h-[64px] items-center justify-center gap-2 rounded-2xl bg-apricot px-4 py-3 text-center text-[15px] font-semibold leading-5 text-pine no-underline transition-colors hover:bg-apricot-light sm:min-h-[76px] sm:text-[17px]"
                >
                  Find your insurer, plus {MORE_COUNT} more plans
                  <ArrowRight size={17} className="shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ) : null}
          </ul>

          <ol className="grid gap-x-10 gap-y-6 p-7 sm:p-10 md:grid-cols-3 lg:px-14 lg:py-12">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[36px_1fr] gap-3">
                <span className="font-serif text-[34px] leading-[0.9] text-apricot" aria-hidden="true">{index + 1}</span>
                <div>
                  <p className="text-[17px] font-semibold">{step.title}</p>
                  <p className="mt-1 text-[15px] leading-6 text-white/75">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_auto] lg:items-start">
          <div>
            <p className="text-[15px] font-semibold text-ink">Good to know</p>
            <ul className="mt-2 grid gap-x-10 gap-y-2 md:grid-cols-3">
              {DIRECT_BILLING_CONDITIONS.map((condition) => (
                <li key={condition} className="text-[14px] leading-6 text-ink-secondary">{condition}</li>
              ))}
            </ul>
          </div>
          {bookingHref ? (
            <TrackedLink
              href={bookingHref}
              event="consultation_request_clicked"
              page="sitewide"
              placement="consultation_primary"
              className="btn-primary"
            >
              Book a free 20-minute consultation
            </TrackedLink>
          ) : (
            <Link href="/insurance" className="btn-outline no-underline">
              Read the insurance guide
              <ArrowRight size={15} className="ml-2" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
