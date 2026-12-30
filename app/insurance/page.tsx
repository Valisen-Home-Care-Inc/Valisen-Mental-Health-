import type { Metadata } from "next";
import Link from "next/link";
import CostCheck from "@/components/site/CostCheck";
import FederalPlan from "@/components/site/FederalPlan";
import InsurerStrips from "@/components/site/InsurerStrips";
import InsurerToggle from "@/components/site/InsurerToggle";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { BookPill, CallPill, Closing, Hero, PriceNote, Questions, type Faq } from "@/components/site/ui";
import { directBillingProviderNames, directBillingSentence, getInsurer } from "@/lib/insuranceProviders";
import { getConsultationRequestUrl } from "@/lib/intake";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { getAcceptingTherapists } from "@/lib/therapists";

const DIRECT_BILLERS = directBillingProviderNames();

/** Labels every request from this page, so the CRM can count them. */
const BOOKING_URL = getConsultationRequestUrl(null, "insurance");

export const metadata: Metadata = pageMetadata({
  path: "/insurance",
  title: "Insurance & Extended Benefits for Therapy in Ottawa | Valisen",
  description:
    `How extended health benefits cover therapy with psychotherapists and social workers, direct billing with ${DIRECT_BILLERS}, and what to ask your insurer.`,
  absoluteTitle: true,
});

type Question = { q: string; a: string; link?: { before: string; href: string; label: string } };
const FAQS: Question[] = [
  {
    q: "Is therapy covered by my work plan?",
    a: "Often, at least in part. Many plans in Ontario cover a Registered Psychotherapist or a Registered Social Worker, but every plan has its own rules and limits. Only your insurer can confirm yours.",
    link: { before: "Read more about", href: "/faq/does-insurance-cover-therapy", label: "what to check in your plan" },
  },
  {
    q: "What should I ask my insurer?",
    a: "Four things. Do you cover Registered Psychotherapists, Registered Social Workers, or both? How much do you pay per session, and what's my yearly maximum? Do I need a doctor's note first? Are online sessions covered the same way?",
  },
  {
    q: "Can you bill for every therapist?",
    a: "Not always. It depends on the therapist's title and what your plan allows. Tell us your insurer when you book and we'll let you know.",
  },
  {
    q: "Can I use Canada Life for online therapy?",
    a: `Yes, if your Canada Life plan covers online sessions with a Registered Psychotherapist or Registered Social Worker. Canada Life plans differ from one employer to the next, so check yours first. ${directBillingSentence(getInsurer("canada-life"))}`,
  },
  {
    q: "Can I use Manulife for psychotherapy?",
    a: `Yes, if your Manulife plan covers your therapist's title. Ask about Registered Psychotherapists and Registered Social Workers separately, because a plan can include one and not the other. ${directBillingSentence(getInsurer("manulife"))}`,
  },
  {
    q: "Does my plan cover an RP (Qualifying)?",
    a: "Some do, and some only cover a fully registered RP. Use the exact title when you ask.",
    link: { before: "See", href: "/faq/rp-vs-rsw", label: "what the titles mean" },
  },
  {
    q: "What if my plan doesn't cover the full fee?",
    a: "You pay the difference. That includes anything above your plan's yearly maximum or per-session limit.",
    link: { before: "You may also be able to", href: "/faq/tax-deductible-therapy", label: "claim therapy as a medical expense" },
  },
  {
    q: "What if my insurer says no?",
    a: "You'd be responsible for the session fee. Ask them why, because it may be something small like a missing detail. If our receipt needs fixing, tell us.",
  },
  {
    q: "Can we claim couples therapy?",
    a: "Some plans cover it and some don't. Ask how they want the claim sent in, and tell us before the session if the receipt needs to be set up a certain way.",
  },
  {
    q: "Does OHIP cover this?",
    a: "No. OHIP doesn't cover private sessions with psychotherapists or social workers. We're preparing a separate service with a physician.",
    link: { before: "You can", href: "/ohip-psychotherapy", label: "join the waitlist" },
  },
];

const INSURANCE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    // Includes the follow-up link sentence, so this matches the visible answer word for word.
    acceptedAnswer: { "@type": "Answer", text: faq.link ? `${faq.a} ${faq.link.before} ${faq.link.label}.` : faq.a },
  })),
};

const BREADCRUMBS = breadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Insurance and direct billing", path: "/insurance" },
]);

const QUESTIONS: Faq[] = FAQS.map((faq) => ({
  question: faq.q,
  answer: <p>{faq.a}{faq.link ? <> {faq.link.before} <Link href={faq.link.href} className="vs-link">{faq.link.label}</Link>.</> : null}</p>,
}));

export default function InsurancePage() {
  const therapists = getAcceptingTherapists().filter((therapist) => therapist.jurisdictions.includes("Ontario"));
  return (
    <SiteShell bookingHref={BOOKING_URL} sticky={<StickyBook label="Book a free call" href={BOOKING_URL} />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(INSURANCE_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(BREADCRUMBS) }} />

      <Hero title="Use your insurance" size="md" lead="Lots of work plans pay for therapy. If yours is eligible, we send the claim for you and you pay only what it doesn't cover.">
        <div className="vs-sec vs-stack m" id="find-your-insurer" style={{ paddingTop: 0, paddingBottom: 56 }}>
          <InsurerToggle bookingHref={BOOKING_URL} openLabel="Find your insurer" closeLabel="Close the list">
            <BookPill href={BOOKING_URL} look="line" placement="hero_primary" />
          </InsurerToggle>
          <PriceNote />
        </div>
        <InsurerStrips />
        <div style={{ height: 56 }} />
      </Hero>

      <CostCheck bookingHref={BOOKING_URL} />

      <section id="other-insurers">
        <div className="vs-sec vs-duo">
          <h2 className="vs-h2">Not on our list? You can still claim.</h2>
          <div className="vs-stack s">
            <p className="vs-lead">You pay for the session and we give you an official receipt. Send it in on your insurer&apos;s site or app, and they pay you back for whatever your plan covers.</p>
            <p className="vs-p s">GreenShield and Medavie Blue Cross work this way with us.</p>
          </div>
        </div>
      </section>

      {therapists.length > 0 ? (
        <section className="vs-navy" id="insurance-therapists">
          <div className="vs-sec vs-stack s" style={{ paddingBottom: 32 }}>
            <h2 className="vs-hb">Check their title</h2>
            <p className="vs-lead">Plans go by the therapist&apos;s title. Ask yours if it covers psychotherapists, social workers or both, then pick from here.</p>
          </div>
          <TherapistStrip people={stripPeople(therapists)} source="insurance" />
          <div style={{ height: 48 }} />
        </section>
      ) : null}

      <FederalPlan bookingHref={BOOKING_URL} />
      <Questions items={QUESTIONS} />
      <Closing title="Not sure if you're covered?" actions={<><BookPill href={BOOKING_URL} look="ink" placement="final_primary" /><CallPill /></>}>
        Ask us on your free call. It takes 20 minutes, by phone, and you decide after.
      </Closing>
    </SiteShell>
  );
}
