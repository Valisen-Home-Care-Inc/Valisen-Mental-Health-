import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import CTASection from "@/components/CTASection";
import BookingNote from "@/components/BookingNote";
import { MATCHING_CTA_LABEL, MATCHING_FORM_URL } from "@/lib/intake";
import InsuranceDirectBilling from "@/components/InsuranceDirectBilling";
import { jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/insurance",
  title: "Insurance & Sun Life Direct Billing for Therapy | Valisen Ottawa",
  description:
    "Valisen offers Sun Life direct billing for eligible private psychotherapy and official receipts for other extended health plans. Learn how coverage, limits and OHIP apply.",
  absoluteTitle: true,
});

const STEPS = [
  {
    n: "01",
    title: "Check your plan",
    body: "Log into your benefits portal or call your provider to confirm mental health coverage. Ask specifically about Registered Psychotherapists (RP) and Registered Social Workers (RSW).",
  },
  {
    n: "02",
    title: "Book online",
    body: "Request a consultation or call our team to discuss next steps and what to check with your benefits provider.",
  },
  {
    n: "03",
    title: "Direct billing or a receipt",
    body: "With an eligible Sun Life plan, we can bill your insurer directly. For other insurers, you'll receive a detailed receipt after each session to submit for reimbursement.",
  },
];

const FAQS = [
  {
    q: "Do you direct bill insurance?",
    a: "Yes. Valisen offers direct billing with Sun Life for eligible private psychotherapy services. Eligibility and coverage depend on your plan, the treating clinician and Sun Life's requirements, and you are responsible for any amount not covered. For other insurers, we provide official receipts you can submit yourself.",
  },
  {
    q: "Is therapy at Valisen covered by OHIP?",
    a: "No. Psychotherapy with our Registered Psychotherapists and Registered Social Workers is a private service that OHIP does not cover. OHIP can cover psychotherapy provided by a physician; Valisen is preparing that service and you can join its waitlist on our OHIP psychotherapy page.",
  },
  {
    q: "Do I need a doctor's referral to claim therapy on insurance?",
    a: "No. In Ontario, you can self-refer to a Registered Psychotherapist or Registered Social Worker. No doctor's note or referral is required in most cases.",
  },
  {
    q: "How much does my plan typically cover?",
    a: "Most plans cover a set dollar amount per year (e.g. $500–$2,000) for registered mental health providers, often at 80–100% per session up to that limit. Coverage specifics depend on your individual plan.",
  },
  {
    q: "What if my plan doesn't fully cover sessions?",
    a: "You are responsible for any portion your plan does not cover, including amounts above annual or per-session limits. We provide clear fee information before your first session so there are no surprises.",
  },
  {
    q: "How do I submit my receipt to insurance?",
    a: "After your session, we provide a properly formatted receipt from Valisen Mental Health. You can submit this to your insurer online, via their app, or by mail — whichever method they offer.",
  },
  {
    q: "Can both partners claim couples therapy on insurance?",
    a: "It depends on your individual plans. Some plans allow each partner to submit a claim separately. We can issue receipts accordingly — just let us know during intake.",
  },
  {
    q: "What types of therapists are covered by insurance?",
    a: "Most extended health plans in Ontario cover Registered Psychotherapists (RP) and Registered Social Workers (RSW). Valisen's team includes both — check your specific plan for eligible provider types.",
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

export default function InsurancePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(INSURANCE_SCHEMA) }}
      />
      <NavBar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-canvas">
        <div
          className="pointer-events-none absolute -right-80 -top-40 h-[700px] w-[700px] rounded-full bg-teal/[0.08] blur-[140px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-40 bottom-0 h-[500px] w-[500px] rounded-full bg-sage/[0.10] blur-[100px]"
          aria-hidden="true"
        />
        <div className="container-v relative z-10 py-24 md:py-32">
          <div className="max-w-[760px]">
            <span className="badge-outline-teal mb-6">INSURANCE &amp; DIRECT BILLING</span>
            <h1 className="mb-6 font-serif text-[42px] font-medium leading-[1.05] tracking-[-1.5px] text-ink md:text-v3xl">
              Using your benefits for{" "}
              <span className="italic text-teal">therapy at Valisen</span>
            </h1>
            <p className="max-w-[620px] text-vbase leading-[1.7] text-ink-secondary">
              Many extended health plans in Ontario include services from Registered Psychotherapists and
              Registered Social Workers. We offer direct billing with Sun Life for eligible services and
              official receipts for other insurers. Private psychotherapy is not covered by OHIP.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <Link
                href={MATCHING_FORM_URL}
                className="btn-primary"
              >
                {MATCHING_CTA_LABEL} <span aria-hidden="true">&rarr;</span>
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

      <section className="border-y border-hairline bg-canvas py-12">
        <div className="container-v grid gap-4 md:grid-cols-[0.6fr_1.4fr] md:items-start">
          <h2 className="font-serif text-[26px] font-medium leading-tight text-ink">Other extended health plans</h2>
          <p className="text-[15px] leading-7 text-ink-secondary">
            If your benefits are with another insurer, Valisen provides an official receipt after each session listing
            the treating clinician&apos;s designation (RP or RSW) so you can submit a claim yourself. Before booking,
            check which provider types your plan covers, any annual or per-session maximums, and whether a physician
            referral is required.
          </p>
        </div>
      </section>

      {/* How to use */}
      <section className="bg-canvas py-24 md:py-32">
        <div className="container-v">
          <div className="mb-14 max-w-[640px]">
            <span className="badge-outline-teal mb-5">HOW IT WORKS</span>
            <h2 className="font-serif text-[34px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
              How to use your insurance benefits
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <article
                key={step.n}
                className="card-lift rounded-card border-[0.5px] border-hairline bg-white p-8"
              >
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal-xlight font-serif text-[20px] font-semibold text-teal">
                  {step.n}
                </div>
                <h3 className="mb-3 font-serif text-vlg font-medium text-ink">{step.title}</h3>
                <p className="text-[14px] leading-[1.65] text-ink-secondary">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* What's typically covered */}
      <section className="bg-white py-24 md:py-32">
        <div className="container-v">
          <div className="mx-auto max-w-[800px]">
            <div className="mb-12 text-center">
              <span className="badge-outline-teal mb-5">WHAT&apos;S COVERED</span>
              <h2 className="font-serif text-[34px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
                What your plan likely includes
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {[
                { label: "Registered Psychotherapist (RP) and Social Worker (RSW) sessions", covered: true },
                { label: "Individual therapy sessions", covered: true },
                { label: "Couples therapy (varies by plan)", covered: true },
                { label: "Virtual/online sessions", covered: true },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl border-[0.5px] border-hairline bg-[#FAFAF8] px-5 py-4"
                >
                  <span className="shrink-0 text-teal" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 12l5 5L20 7"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="text-[14px] font-medium text-ink">{item.label}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-[13px] text-ink-secondary">
              Coverage specifics depend on your individual plan. We help you confirm during intake.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-canvas py-24 md:py-32">
        <div className="container-v max-w-[800px]">
          <div className="mb-12 text-center">
            <span className="badge-outline-teal mb-5">FAQ</span>
            <h2 className="font-serif text-[34px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
              Common insurance questions
            </h2>
          </div>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-card border-[0.5px] border-hairline bg-white p-6"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-vlg font-medium text-ink">
                  {faq.q}
                  <span className="shrink-0 text-teal transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-[14.5px] leading-[1.7] text-ink-secondary">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CTASection
        dark
        headline="Ready to get started?"
        subtext="Request a consultation or call us if you have general insurance questions."
      />
      <Footer />
    </main>
  );
}
