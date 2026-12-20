import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import CTASection from "@/components/CTASection";
import BookingNote from "@/components/BookingNote";
import InsuranceDirectBilling from "@/components/InsuranceDirectBilling";
import TherapistFeeTable from "@/components/TherapistFeeTable";
import { MATCHING_CTA_LABEL, MATCHING_FORM_URL } from "@/lib/intake";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { CURRENT_THERAPIST_SESSION_PRICE, THERAPY_PRICE_RANGE } from "@/lib/therapists";

const DIRECT_BILLERS = directBillingProviderNames();

export const metadata: Metadata = pageMetadata({
  path: "/insurance",
  title: "Insurance & Extended Benefits for Therapy in Ottawa | Valisen",
  description:
    `How extended health benefits cover therapy with psychotherapists and social workers, when we can bill ${DIRECT_BILLERS} directly, and what to ask your insurer.`,
  absoluteTitle: true,
});

// Worked example only. Uses the standard fee and an 80% plan to show the arithmetic.
const EXAMPLE_FEE = CURRENT_THERAPIST_SESSION_PRICE;
const EXAMPLE_PERCENT = 80;
const EXAMPLE_PAID = (EXAMPLE_FEE * EXAMPLE_PERCENT) / 100;

const STEPS = [
  {
    title: "Check your plan",
    body: "Look in your benefits booklet or portal, or call your insurer. Confirm which designations are covered and your yearly maximum.",
  },
  {
    title: "Have your session and pay",
    body: "You'll know the fee before you book. After the session, we give you an official receipt with your therapist's name and designation.",
  },
  {
    title: "Send in your claim",
    body: "Submit the receipt through your insurer's website or app. They pay you back for whatever your plan covers.",
  },
];

const QUESTIONS = [
  "Does my plan cover Registered Psychotherapists (RP), Registered Social Workers (RSW), or both?",
  "If my therapist is an RP (Qualifying), are they covered too?",
  "What is my yearly maximum, and how much of it is left?",
  "Do you pay a percentage of each session, or up to a set amount?",
  "Do I need a doctor's referral or pre-approval before you'll reimburse me?",
  "Are online sessions covered the same way as in-person ones?",
  "For couples therapy, whose plan does the claim go through?",
  `If I'm with ${DIRECT_BILLERS}, does my plan allow my therapist to bill you directly?`,
];

const FAQS = [
  {
    q: "Is therapy covered by insurance in Ottawa?",
    a: "Often, at least in part. Many extended health plans in Ontario cover sessions with a Registered Psychotherapist or Registered Social Worker, but each plan sets its own rules and limits. Only your insurer can confirm what yours includes.",
  },
  {
    q: "Do you bill insurance companies directly?",
    a: `Valisen offers direct billing with ${DIRECT_BILLERS} for eligible private psychotherapy services. Eligibility depends on your plan, your therapist's designation and the insurer's requirements, and you pay any amount that isn't covered. For other insurers, we provide official receipts you can submit yourself.`,
  },
  {
    q: "Can I use direct billing with every Valisen therapist?",
    a: "Not necessarily. It depends on your therapist's designation and on what your plan allows. Tell us your insurer when you book and we'll let you know whether direct billing is an option.",
  },
  {
    q: "What if my plan doesn't cover the full fee?",
    a: "You pay the difference. That includes anything above your plan's yearly maximum or per-session limit, and any claim your insurer declines.",
  },
  {
    q: "Do I need a doctor's referral?",
    a: "You don't need a referral to see a Valisen therapist. Some plans ask for one before they'll reimburse you, so check before your first paid session.",
  },
  {
    q: "Can we claim couples therapy?",
    a: "It depends on your plans. Some cover couples sessions and some don't. Ask your insurer how to submit the claim, and let us know before the session if you need the receipt set up a certain way.",
  },
  {
    q: "Does OHIP cover therapy at Valisen?",
    a: "No. OHIP doesn't cover private sessions with our Registered Psychotherapists and Registered Social Workers. It can cover psychotherapy provided by a physician. Valisen is preparing that service, and you can join its waitlist.",
  },
];

const INSURANCE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

const BREADCRUMBS = breadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Insurance and direct billing", path: "/insurance" },
]);

const H2 = "font-serif text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-ink md:text-[42px]";
const INLINE_LINK = "font-semibold text-teal-dark underline underline-offset-2 hover:text-teal";

export default function InsurancePage() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(INSURANCE_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(BREADCRUMBS) }} />
      <NavBar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-canvas">
        <div
          className="pointer-events-none absolute -right-80 -top-40 h-[700px] w-[700px] rounded-full bg-teal/[0.08] blur-[140px]"
          aria-hidden="true"
        />
        <div className="container-v relative z-10 py-16 md:py-24">
          <div className="max-w-[780px]">
            <h1 className="mb-6 font-serif text-[40px] font-medium leading-[1.05] tracking-[-1.5px] text-ink md:text-v3xl">
              Using insurance for therapy in{" "}
              <span className="italic text-teal">Ottawa and Ontario</span>
            </h1>
            <p className="max-w-[640px] text-[16px] leading-[1.7] text-ink-secondary">
              Many extended health plans pay for part or all of a session with a Registered Psychotherapist or
              Registered Social Worker. You can claim it back with our receipt, or, with an eligible{" "}
              {DIRECT_BILLERS} plan, we can bill your insurer for you.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <Link href={MATCHING_FORM_URL} className="btn-primary">
                {MATCHING_CTA_LABEL} <span aria-hidden="true" className="ml-1.5">&rarr;</span>
              </Link>
              <a href="tel:613-707-0333" className="btn-outline">
                Call 613-707-0333
              </a>
            </div>
            <BookingNote className="mt-4 max-w-[520px]" />
          </div>
        </div>
      </section>

      <InsuranceDirectBilling id="direct-billing" showGuideLink={false} />

      {/* Reimbursement */}
      <section className="bg-canvas py-16 md:py-24" aria-labelledby="reimbursement-heading">
        <div className="container-v">
          <div className="max-w-[680px]">
            <h2 id="reimbursement-heading" className={H2}>
              How reimbursement works with other insurers
            </h2>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              If we can&apos;t bill your insurer directly, you pay for the session and claim it back.
            </p>
          </div>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-card border-[0.5px] border-hairline bg-white p-7">
                <span className="font-serif text-[26px] leading-none text-teal" aria-hidden="true">{index + 1}</span>
                <h3 className="mt-4 font-serif text-[21px] font-medium text-ink">{step.title}</h3>
                <p className="mt-2 text-[14.5px] leading-[1.65] text-ink-secondary">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-card border border-teal/20 bg-teal/[0.06] px-6 py-5 text-[15px] leading-7 text-teal-dark">
            <strong className="font-semibold">For example:</strong> if a session is ${EXAMPLE_FEE} and your plan pays{" "}
            {EXAMPLE_PERCENT}%, you&apos;d get ${EXAMPLE_PAID} back and pay ${EXAMPLE_FEE - EXAMPLE_PAID} yourself,
            until you reach your yearly maximum. Your own plan&apos;s numbers will be different.
          </div>
        </div>
      </section>

      {/* Designations and fees */}
      <section className="bg-white py-16 md:py-24" aria-labelledby="designation-heading">
        <div className="container-v grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <h2 id="designation-heading" className={H2}>
              Match your plan to a therapist
            </h2>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              Insurers pay based on your therapist&apos;s designation. If your plan lists only social workers or only
              psychotherapists, choose a therapist with that designation before you book.
            </p>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              Individual sessions are {THERAPY_PRICE_RANGE}. See{" "}
              <Link href="/faq/therapy-cost-ottawa" className={INLINE_LINK}>what therapy costs in Ottawa</Link>{" "}
              or <Link href="/therapists" className={INLINE_LINK}>compare therapists</Link> by specialty and language.
            </p>
          </div>
          <TherapistFeeTable showCollege />
        </div>
      </section>

      {/* Questions for the insurer */}
      <section className="bg-canvas py-16 md:py-24" aria-labelledby="ask-heading">
        <div className="container-v">
          <div className="max-w-[680px]">
            <h2 id="ask-heading" className={H2}>
              What to ask your insurer
            </h2>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              A five-minute call before your first paid session can save you from a surprise bill.
            </p>
          </div>
          <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
            {QUESTIONS.map((question) => (
              <li key={question} className="border-t border-black/[0.08] py-4 text-[15px] leading-7 text-ink">
                {question}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16 md:py-24" aria-labelledby="insurance-faq-heading">
        <div className="container-v max-w-[860px]">
          <h2 id="insurance-faq-heading" className={H2}>
            Common insurance questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group rounded-card border-[0.5px] border-hairline bg-white p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-vlg font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span className="shrink-0 text-teal transition-transform duration-200 group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-[15px] leading-[1.7] text-ink-secondary">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-[15px] leading-7 text-ink-secondary">
            Looking for OHIP-covered care?{" "}
            <Link href="/ohip-psychotherapy" className={INLINE_LINK}>Join the physician psychotherapy waitlist</Link>.
          </p>
        </div>
      </section>

      <CTASection
        dark
        headline="Talk to a therapist first, for free"
        subtext="The 20-minute phone consultation costs nothing and doesn't use your benefits. Bring your insurance questions."
      />
      <Footer />
    </main>
  );
}
