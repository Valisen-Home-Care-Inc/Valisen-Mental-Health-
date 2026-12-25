import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, Stethoscope } from "lucide-react";
import FAQ from "@/components/FAQ";
import CareAccess from "@/components/home/CareAccess";
import HealthcareCommunity from "@/components/HealthcareCommunity";
import InsuranceDirectBilling from "@/components/InsuranceDirectBilling";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import Footer from "@/components/Footer";
import FunnelPageAnalytics from "@/components/FunnelPageAnalytics";
import HeroSection from "@/components/HeroSection";
import ServicesMarquee from "@/components/home/ServicesMarquee";
import NavBar from "@/components/NavBar";
import { TherapistPreviewGrid } from "@/components/TherapistDirectoryExperience";
import TrackedLink from "@/components/TrackedLink";
import {
  CONSULTATION_DURATION_MINUTES,
  formatTherapySession,
  getActiveTherapists,
  getTherapyPriceSummary,
  THERAPY_PRICE_RANGE_SHORT,
  THERAPY_SESSION_DURATION_MINUTES,
} from "@/lib/therapists";
import { getLiveLanguagePages } from "@/lib/languagePages";

export const metadata: Metadata = {
  title: "Find a Therapist in Ontario | Fees & Free Consultation",
  description:
    `Compare registered therapists offering online sessions in Ottawa and across Ontario. See fees upfront (${THERAPY_PRICE_RANGE_SHORT}) and book a free 20-minute consultation.`,
  alternates: {
    canonical: "https://valisenmentalhealth.com",
  },
};

const activeTherapists = getActiveTherapists();

const PROCESS = [
  { title: "Tell us what matters", body: "Compare the team yourself, or tell us what you're looking for and who you'd feel comfortable with." },
  { title: "Have a free call", body: "Share when you're available. Our team arranges a short phone consultation, with no obligation." },
  { title: "Decide after you've talked", body: "Ask about fit, approach, fees and scheduling. Then choose what comes next." },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How much does therapy cost?",
      acceptedAnswer: {
        "@type": "Answer",
        text: `${getTherapyPriceSummary(activeTherapists)}. The current fee range and duration are shown on every therapist card.`,
      },
    },
    {
      "@type": "Question",
      name: "Is the 20-minute consultation free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. The initial 20-minute phone consultation is free and separate from a paid therapy session.",
      },
    },
    {
      "@type": "Question",
      name: "Will my insurance reimburse therapy?",
      acceptedAnswer: {
        "@type": "Answer",
        text: `Valisen offers direct billing with ${directBillingProviderNames()} for eligible private psychotherapy services, and provides official receipts for other extended health plans. Coverage depends on your plan, your therapist’s professional designation and your insurer’s requirements. Private psychotherapy is not covered by OHIP.`,
      },
    },
  ],
};

export default function HomePage() {
  return (
    <main className="overflow-x-clip bg-canvas pb-20 md:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <FunnelPageAnalytics
        page="homepage"
        observePricing
        observeInsurance
      />
      <NavBar />
      <HeroSection />
      <ServicesMarquee />

      <section
        id="therapist-comparison"
        className="scroll-mt-24 bg-canvas py-20 md:py-28"
        aria-labelledby="team-heading"
      >
        <div className="container-v">
          <div data-reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[720px]">
              <h2
                id="team-heading"
                className="font-serif text-[38px] font-medium leading-[1.04] tracking-[-0.02em] text-ink md:text-[56px]"
              >
                Meet the team. Fees and languages included.
              </h2>
              <p className="mt-4 max-w-[600px] text-[17px] leading-7 text-ink-secondary">
                See what each therapist helps with, who they see and what a session costs, all in one place.
              </p>
            </div>
            <Link
              href="/therapists"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 text-[15px] font-semibold text-teal-dark no-underline hover:underline"
            >
              Filter and compare
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 md:mt-12">
            <TherapistPreviewGrid />
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-1" aria-label="Therapy in other languages">
            {getLiveLanguagePages().map((page) => (
              <li key={page.path}>
                <Link
                  href={page.path}
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal-dark no-underline hover:underline"
                >
                  {page.label}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CareAccess tone="white" />

      <section className="bg-canvas py-16 md:py-28" aria-labelledby="process-heading">
        <div className="container-v">
          <h2
            data-reveal
            id="process-heading"
            className="max-w-[760px] font-serif text-[38px] font-medium leading-[1.04] tracking-[-0.02em] text-ink md:text-[56px]"
          >
            From “I should talk to someone” to actually talking.
          </h2>
          <ol className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-10">
            {PROCESS.map((step, index) => (
              <li key={step.title} data-reveal data-reveal-delay={String(index)} className="border-t-2 border-pine pt-5">
                <span className="font-serif text-[56px] font-medium leading-none text-teal" aria-hidden="true">{index + 1}</span>
                <h3 className="mt-4 text-[20px] font-semibold leading-7 text-ink">{step.title}</h3>
                <p className="mt-2 text-[16px] leading-7 text-ink-secondary">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="pricing"
        className="scroll-mt-24 bg-[#FFE9DA] py-16 md:py-28"
        aria-labelledby="pricing-heading"
      >
        <div className="container-v grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div data-reveal>
            <h2
              id="pricing-heading"
              className="font-serif text-[38px] font-medium leading-[1.04] tracking-[-0.02em] text-ink md:text-[56px]"
            >
              Know the cost before you book.
            </h2>
            <p className="mt-8 font-serif text-[64px] font-medium leading-none tracking-[-0.03em] text-pine md:text-[84px]">
              {THERAPY_PRICE_RANGE_SHORT}
            </p>
            <p className="mt-3 text-[17px] leading-7 text-ink">
              per {THERAPY_SESSION_DURATION_MINUTES}-minute individual session, depending on the therapist.
            </p>
            <p className="mt-6 border-t border-pine/20 pt-6 text-[17px] leading-7 text-ink">
              <strong className="font-semibold">Your first call is free.</strong> It&apos;s {CONSULTATION_DURATION_MINUTES} minutes
              by phone to ask about fit, approach, fees and scheduling.
            </p>
          </div>

          <div data-reveal data-reveal-delay="1" className="rounded-[24px] bg-white p-6 md:p-9">
            <ul className="divide-y divide-hairline">
              {activeTherapists.map((therapist) => (
                <li key={therapist.slug} className="flex items-center gap-4 py-3.5 first:pt-0">
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-teal-light">
                    {therapist.avatar ? <Image src={therapist.avatar} alt="" fill sizes="56px" className="object-cover" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold leading-6 text-ink">{therapist.name}</span>
                    <span className="block text-[14px] leading-5 text-ink-secondary">{therapist.credentialSummary}</span>
                  </span>
                  <span className="shrink-0 text-right text-[17px] font-semibold text-ink">
                    <span className="sr-only">{formatTherapySession(therapist)}</span>
                    <span aria-hidden="true">${therapist.therapySessionPriceMaximum}</span>
                  </span>
                </li>
              ))}
            </ul>
            <ul className="mt-4 space-y-3 border-t border-hairline pt-6 text-[15px] leading-6 text-ink-secondary">
              <PriceNote>
                We confirm your fee before your first paid session.{" "}
                <Link href="/faq/therapy-cost-ottawa" className="font-semibold text-teal-dark underline underline-offset-2">
                  What therapy costs in Ottawa
                </Link>
              </PriceNote>
              <PriceNote>
                Direct billing with {directBillingProviderNames()} is available for eligible
                services. You pay any amount your plan doesn&apos;t cover.
              </PriceNote>
              <PriceNote>
                Private psychotherapy is not covered by OHIP. Official receipts
                list your therapist’s designation (RP or RSW) for other insurers.
              </PriceNote>
            </ul>
          </div>
        </div>
      </section>

      <InsuranceDirectBilling />

      <section className="border-y border-hairline bg-canvas py-10" aria-label="OHIP-covered psychotherapy">
        <div data-reveal className="container-v flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-teal-xlight text-teal-dark">
              <Stethoscope size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[16px] font-semibold text-ink">Looking for OHIP-covered psychotherapy?</p>
              <p className="mt-1 max-w-[640px] text-[14px] leading-6 text-ink-secondary">
                Valisen is preparing to offer physician-provided psychotherapy. Join the waitlist and learn how referrals work.
              </p>
            </div>
          </div>
          <Link href="/ohip-psychotherapy" className="btn-outline min-h-12 shrink-0 gap-2 px-6 text-[14px] no-underline">
            OHIP psychotherapy waitlist
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <HealthcareCommunity />

      <FAQ />

      <section className="bg-apricot py-16 text-pine md:py-24">
        <div data-reveal className="container-v grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-end lg:gap-16">
          <div>
            <div className="flex -space-x-3" aria-hidden="true">
              {activeTherapists.map((therapist) =>
                therapist.avatar ? (
                  <span key={therapist.slug} className="relative h-14 w-14 overflow-hidden rounded-full ring-[3px] ring-apricot">
                    <Image src={therapist.avatar} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                ) : null,
              )}
            </div>
            <h2 className="mt-6 max-w-[700px] font-serif text-[42px] font-medium leading-[1.02] tracking-[-0.025em] md:text-[66px]">
              Start with a free <span className="whitespace-nowrap">{CONSULTATION_DURATION_MINUTES}-minute</span> call.
            </h2>
          </div>
          <div>
            <p className="text-[17px] leading-7">
              Ready to meet a therapist, or still deciding? Either is fine. Our team confirms every request.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <TrackedLink
                href="/consultation?source=website"
                event="consultation_request_clicked"
                page="homepage"
                placement="final_primary"
                className="btn-dark min-h-[54px] whitespace-nowrap px-6"
              >
                Book Free Consultation
                <ArrowRight size={16} className="ml-2" aria-hidden="true" />
              </TrackedLink>
              <TrackedLink
                href="#therapist-comparison"
                event="hero_compare_clicked"
                page="homepage"
                placement="final_secondary"
                className="btn min-h-[54px] whitespace-nowrap border border-pine/50 px-6 text-pine hover:bg-white/40"
              >
                Compare Therapists
              </TrackedLink>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function PriceNote({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <Check size={17} className="mt-1 shrink-0 text-teal" aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}
