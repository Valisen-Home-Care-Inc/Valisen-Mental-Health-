import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import TherapistWall from "@/components/home/TherapistWall";
import TrackedLink from "@/components/TrackedLink";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { MATCHING_FORM_URL } from "@/lib/intake";
import {
  CONSULTATION_DURATION_MINUTES,
  THERAPY_PRICE_RANGE,
  THERAPY_PRICE_RANGE_SHORT,
  getActiveTherapists,
  getVerifiedLanguages,
  joinList,
} from "@/lib/therapists";

const activeTherapists = getActiveTherapists();
/** Faces that fit beside the text on a small phone. */
const MOBILE_FACES = 6;
const extraFaces = Math.max(0, activeTherapists.length - MOBILE_FACES);

const FACTS = [
  { label: "First call", value: `Free, ${CONSULTATION_DURATION_MINUTES} minutes by phone` },
  { label: "Sessions", value: THERAPY_PRICE_RANGE },
  { label: "Languages", value: joinList(getVerifiedLanguages(activeTherapists)) },
  { label: "Direct billing", value: directBillingProviderNames() },
];

export default function HeroSection() {
  return (
    <section data-home-hero className="relative overflow-hidden bg-teal-xlight">
      {/* Mobile: hero plus the services band fill the first screen exactly. */}
      <div className="container-v relative grid min-h-[calc(100svh-65px-44px)] content-center py-9 sm:py-12 lg:min-h-0 lg:pb-8 lg:pt-12">
        <div className="lg:grid lg:grid-cols-[1.35fr_1fr] lg:items-end lg:gap-12">
          <div>
            <p className="text-[14px] font-semibold text-teal-dark lg:hidden">
              Online therapy across Ontario
            </p>
            <h1 className="mt-3 font-serif text-[43px] font-medium leading-[1] tracking-[-0.03em] text-pine sm:text-[58px] lg:mt-0 lg:text-[clamp(42px,4vw,57px)]">
              <span className="lg:hidden">Find the therapist who feels right, without the endless search.</span>
              <span className="hidden lg:inline">
                Finding the right therapist shouldn&apos;t feel like another problem to solve.
              </span>
            </h1>
          </div>

          <div>
            <p className="mt-4 max-w-[560px] text-[16px] leading-[1.6] text-ink-secondary lg:mt-0 lg:text-[17px]">
              <span className="lg:hidden">
                Tell us what&apos;s been hard. We&apos;ll narrow the team, show fees upfront and book your free call.
              </span>
              <span className="hidden lg:inline">
                Tell us what&apos;s been difficult. We&apos;ll narrow the options, show you the price upfront and book a
                free {CONSULTATION_DURATION_MINUTES}-minute call. Every session is online, anywhere in Ontario.
              </span>
            </p>

            <div className="mt-5 flex items-center gap-3 lg:hidden">
              <div className="flex shrink-0 -space-x-3">
                {activeTherapists.slice(0, MOBILE_FACES).map((therapist, index) =>
                  therapist.avatar ? (
                    <span
                      key={therapist.slug}
                      className="avatar-in relative h-10 w-10 overflow-hidden rounded-full bg-teal-light ring-2 ring-teal-xlight sm:h-11 sm:w-11"
                      style={{ animationDelay: `${0.15 + index * 0.09}s`, zIndex: activeTherapists.length - index }}
                    >
                      <Image src={therapist.avatar} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                  ) : null,
                )}
                {extraFaces > 0 ? (
                  <span className="relative grid h-10 w-10 place-items-center rounded-full bg-pine text-[13px] font-semibold text-white ring-2 ring-teal-xlight">
                    +{extraFaces}
                  </span>
                ) : null}
              </div>
              <p className="min-w-0 text-[14px] leading-5 text-ink-secondary">
                <span className="block font-semibold text-ink">Trusted Licensed Therapists</span>
                Supporting the Ontario community
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-7">
              <TrackedLink
                href={MATCHING_FORM_URL}
                event="consultation_request_clicked"
                page="homepage"
                placement="hero_primary"
                className="btn-primary min-h-[54px] w-full whitespace-nowrap px-6 sm:w-auto"
              >
                Book Free Consultation
                <ArrowRight size={17} className="ml-2" aria-hidden="true" />
              </TrackedLink>
              <TrackedLink
                href="#therapist-comparison"
                event="hero_compare_clicked"
                page="homepage"
                placement="hero_secondary"
                className="btn-outline min-h-[50px] whitespace-nowrap px-6 lg:min-h-[54px]"
              >
                <span className="lg:hidden">See all therapists and fees</span>
                <span className="hidden lg:inline">Compare therapists</span>
              </TrackedLink>
            </div>

            <TrackedLink
              href="tel:613-707-0333"
              event="hero_phone_clicked"
              secondaryEvent="phone_clicked"
              page="homepage"
              placement="hero_phone"
              className="mt-3 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-ink no-underline hover:text-teal"
            >
              <Phone size={15} className="text-teal" aria-hidden="true" />
              Prefer to talk? Call 613-707-0333
            </TrackedLink>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-pine/15 pt-4 lg:hidden">
          <div>
            <dt className="text-[13px] text-ink-secondary">First call</dt>
            <dd className="text-[15px] font-semibold text-ink">Free, {CONSULTATION_DURATION_MINUTES} min</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-secondary">Sessions</dt>
            <dd className="text-[15px] font-semibold text-ink">{THERAPY_PRICE_RANGE_SHORT}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-secondary">Insurance</dt>
            <dd className="text-[15px] font-semibold text-ink">Direct billing</dd>
          </div>
        </dl>
      </div>

      {/* Desktop: the whole team, then the practical facts. Fits any team size. */}
      <div className="relative hidden lg:block">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[42%] bg-pine" />
        <div className="container-v relative">
          <TherapistWall
            team={activeTherapists.map((therapist) => ({
              slug: therapist.slug,
              name: therapist.name,
              credential: therapist.credentialSummary,
              photo: therapist.photo,
              initials: therapist.initials,
              focus: therapist.specialties.slice(0, 3).join(", "),
              languages: therapist.languages.join(", "),
              profileUrl: therapist.profileUrl,
            }))}
          />
          <dl className="grid grid-cols-4 gap-8 py-8 text-white">
            {FACTS.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[14px] text-teal-light">{fact.label}</dt>
                <dd className="mt-0.5 text-[16px] font-semibold leading-6">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
