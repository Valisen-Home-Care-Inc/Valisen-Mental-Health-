import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  MessageCircle,
  Search,
  Stethoscope,
} from "lucide-react";
import FAQ from "@/components/FAQ";
import CareAccess from "@/components/home/CareAccess";
import HealthcareCommunity from "@/components/HealthcareCommunity";
import InsuranceDirectBilling from "@/components/InsuranceDirectBilling";
import Footer from "@/components/Footer";
import FunnelPageAnalytics from "@/components/FunnelPageAnalytics";
import HeroSection from "@/components/HeroSection";
import ServicesMarquee from "@/components/home/ServicesMarquee";
import NavBar from "@/components/NavBar";
import PsychologyTodayNote from "@/components/PsychologyTodayNote";
import { TherapistPreviewGrid } from "@/components/TherapistDirectoryExperience";
import TrackedLink from "@/components/TrackedLink";
import {
  CONSULTATION_DURATION_MINUTES,
  formatTherapySession,
  getAcceptingTherapists,
  getActiveTherapists,
  getTherapyPriceSummary,
  getVerifiedLanguages,
  THERAPY_PRICE_RANGE,
  THERAPY_PRICE_RANGE_SHORT,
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
const acceptingTherapists = getAcceptingTherapists();
const languages = getVerifiedLanguages(activeTherapists);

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
        text: "Valisen offers direct billing with Sun Life for eligible private psychotherapy services, and provides official receipts for other extended health plans. Coverage depends on your plan, your therapist’s professional designation and your insurer’s requirements. Private psychotherapy is not covered by OHIP.",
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
        aria-label="Valisen at a glance"
        className="hidden border-y border-hairline bg-white md:block"
      >
        <dl className="container-v grid grid-cols-2 gap-x-4 gap-y-7 py-8 lg:grid-cols-5 lg:gap-y-0">
          <TrustFact
            label="Regulated professionals"
            value="RP and RSW"
          />
          <TrustFact
            label="Currently accepting"
            value={`${acceptingTherapists.length} of ${activeTherapists.length}`}
          />
          <TrustFact
            label="Consultation"
            value={`Free · ${CONSULTATION_DURATION_MINUTES} min`}
          />
          <TrustFact label="Service area" value="Virtual · Ontario" />
          <TrustFact
            label="Verified languages"
            value={languages.join(" · ")}
            last
          />
        </dl>
      </section>


      <section
        id="therapist-comparison"
        className="scroll-mt-24 bg-canvas py-20 md:py-28"
        aria-labelledby="team-heading"
      >
        <div className="container-v">
          <div data-reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[720px]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
                Compare therapists &amp; fees
              </span>
              <h2
                id="team-heading"
                className="mt-3 font-serif text-[36px] font-medium leading-[1.08] text-ink md:text-[50px]"
              >
                A focused team, with the essentials visible.
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-ink-secondary">
                Availability, areas of practice, languages, format and session
                fees for every clinician, side by side, before you open a
                single profile.
              </p>
            </div>
            <Link
              href="/therapists"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-teal no-underline"
            >
              Filter and compare the team
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div data-reveal data-reveal-delay="1" className="mt-10">
            <TherapistPreviewGrid />
          </div>
          <PsychologyTodayNote className="mt-8" />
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

      <section className="border-t border-hairline bg-canvas py-20 md:py-28" aria-labelledby="process-heading">
        <div className="container-v">
          <div data-reveal className="max-w-[660px]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
              How it works
            </span>
            <h2
              id="process-heading"
              className="mt-3 font-serif text-[36px] font-medium leading-tight text-ink md:text-[48px]"
            >
              A clearer path from uncertainty to a conversation.
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <ProcessCard
              number="01"
              icon={<Search size={20} aria-hidden="true" />}
              title="Tell us what matters"
              body="Compare the team or share your therapist preference with us."
            />
            <ProcessCard
              number="02"
              icon={<MessageCircle size={20} aria-hidden="true" />}
              title="Choose a free consultation"
              body="Share your availability and therapist preference so our team can coordinate the consultation."
            />
            <ProcessCard
              number="03"
              icon={<ClipboardCheck size={20} aria-hidden="true" />}
              title="Decide after the conversation"
              body="Use the consultation to ask about fit, approach, fees, and scheduling before choosing what comes next."
            />
          </div>
        </div>
      </section>

      <section
        id="pricing"
        className="scroll-mt-24 bg-[#E7EFE9] py-20 md:py-28"
        aria-labelledby="pricing-heading"
      >
        <div className="container-v">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div data-reveal>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-dark">
                Transparent pricing
              </span>
              <h2
                id="pricing-heading"
                className="mt-3 font-serif text-[38px] font-medium leading-[1.08] text-ink md:text-[52px]"
              >
                Know the cost before you book.
              </h2>
              <div className="mt-7 rounded-[22px] bg-[#123F40] p-6 text-white shadow-xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-light">
                  Consultation
                </p>
                <p className="mt-2 font-serif text-[29px]">
                  Free · {CONSULTATION_DURATION_MINUTES} minutes
                </p>
                <p className="mt-3 text-[13px] leading-6 text-white/70">
                  A short phone conversation to ask about fit, approach, fees,
                  scheduling, and what working together could look like.
                </p>
              </div>
            </div>

            <div data-reveal data-reveal-delay="1" className="rounded-[24px] border border-teal/15 bg-white p-6 shadow-[0_12px_40px_rgba(25,58,56,0.07)] md:p-8">
              <p className="text-[13px] font-semibold text-teal-dark">
                Paid therapy sessions
              </p>
              <p className="mt-2 font-serif text-[28px] font-medium text-ink">
                {getTherapyPriceSummary(activeTherapists)}
              </p>
              <div className="mt-6 divide-y divide-hairline border-y border-hairline">
                {activeTherapists.map((therapist) => (
                  <div
                    key={therapist.slug}
                    className="flex flex-col justify-between gap-1 py-3.5 text-[13px] sm:flex-row sm:items-center"
                  >
                    <span className="font-semibold text-ink">
                      {therapist.name} · {therapist.credentialSummary}
                    </span>
                    <span className="text-ink-secondary">
                      {formatTherapySession(therapist)}
                    </span>
                  </div>
                ))}
              </div>
              <ul className="mt-6 space-y-3 text-[13px] leading-6 text-ink-secondary">
                <li className="flex gap-2.5">
                  <Check size={15} className="mt-1 shrink-0 text-teal" aria-hidden="true" />
                  Individual sessions are {THERAPY_PRICE_RANGE}, depending on
                  the therapist. We confirm your fee before your first paid
                  session.{" "}
                  <Link href="/faq/therapy-cost-ottawa" className="font-semibold text-teal-dark underline underline-offset-2">
                    What therapy costs in Ottawa
                  </Link>
                </li>
                <li className="flex gap-2.5">
                  <Check size={15} className="mt-1 shrink-0 text-teal" aria-hidden="true" />
                  Direct billing with Sun Life is available for eligible
                  services; you pay any amount your plan doesn&apos;t cover.
                </li>
                <li className="flex gap-2.5">
                  <Check size={15} className="mt-1 shrink-0 text-teal" aria-hidden="true" />
                  Private psychotherapy is not covered by OHIP. Official
                  receipts list the treating professional’s designation (RP or
                  RSW) for other insurers.
                </li>
              </ul>
            </div>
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

      <section className="bg-[#123F40] py-20 text-white md:py-24">
        <div data-reveal className="container-v text-center">
          <h2 className="mx-auto max-w-[760px] font-serif text-[38px] font-medium leading-tight md:text-[54px]">
            Ready to meet a therapist—or still deciding?
          </h2>
          <p className="mx-auto mt-4 max-w-[620px] text-[15px] leading-7 text-white/70">
            Request a free consultation, or compare every therapist’s areas,
            availability, and fee.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <TrackedLink
              href="/consultation?source=website"
              event="consultation_request_clicked"
              page="homepage"
              placement="final_primary"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-white px-7 text-sm font-semibold text-[#123F40] shadow-lg"
            >
              Book Free Consultation
              <ArrowRight size={16} className="ml-2" aria-hidden="true" />
            </TrackedLink>
            <TrackedLink
              href="#therapist-comparison"
              event="hero_compare_clicked"
              page="homepage"
              placement="final_secondary"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-white/30 px-7 text-sm font-semibold text-white"
            >
              Compare Therapists &amp; Fees
            </TrackedLink>
          </div>
          <p className="mt-5 text-[11px] text-white/45">
            Consultation requests are coordinated and confirmed by the Valisen team.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function TrustFact({
  label,
  value,
  last = false,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <div
      className={`min-w-0 px-2 text-center ${
        last ? "" : "lg:border-r lg:border-hairline"
      }`}
    >
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-hint">
        {label}
      </dt>
      <dd className="mt-1.5 break-words text-[13px] font-semibold text-ink">
        {value}
      </dd>
    </div>
  );
}

function ProcessCard({
  number,
  icon,
  title,
  body,
}: {
  number: string;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <article
      data-reveal
      data-reveal-delay={String(Number(number) - 1)}
      className="rounded-[22px] border border-hairline bg-white p-6"
    >
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal-xlight text-teal-dark">
          {icon}
        </span>
        <span className="font-serif text-[28px] text-teal/25" aria-hidden="true">
          {number}
        </span>
      </div>
      <h3 className="mt-6 text-[18px] font-semibold text-ink">{title}</h3>
      <p className="mt-3 text-[13.5px] leading-6 text-ink-secondary">{body}</p>
    </article>
  );
}
