import type { Metadata } from "next";
import Link from "next/link";
import FunnelPageAnalytics from "@/components/FunnelPageAnalytics";
import InsurerStrips from "@/components/site/InsurerStrips";
import InsurerToggle from "@/components/site/InsurerToggle";
import Quiz from "@/components/site/Quiz";
import HelpLinks from "@/components/site/HelpLinks";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { CareAccessBand, DIRECT_BILLING_FAQ } from "@/components/site/LiveCopy";
import { FAQS } from "@/components/FAQ";
import { BookPill, CallPill, Dropdowns, HowToStart, LinkPill, Pairs, PriceTable, PriceNote, Questions, type Faq } from "@/components/site/ui";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { MATCHING_FORM_URL, getConsultationRequestUrl } from "@/lib/intake";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { pageMetadata } from "@/lib/seo";
import { CLINIC_CONTACT } from "@/lib/siteConfig";
import {
  THERAPY_PRICE_RANGE,
  getActiveTherapists,
  getTherapyPriceSummary,
  THERAPY_PRICE_RANGE_SHORT,
} from "@/lib/therapists";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "Online Therapy in Ottawa & Ontario | Valisen Mental Health",
  description:
    `Compare registered therapists offering online sessions in Ottawa and across Ontario. See fees upfront (${THERAPY_PRICE_RANGE_SHORT}) and book a free 20-minute consultation.`,
  absoluteTitle: true,
});

const activeTherapists = getActiveTherapists();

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

/** How we work, folded up so the page stays short. */
const HOW_WE_WORK: Faq[] = [
  {
    question: "A clearer path from uncertainty to a conversation.",
    answer: (
      <Pairs
        items={[
          { title: "Tell us what matters", body: "Compare the team or share your therapist preference with us." },
          { title: "Choose a free consultation", body: "Share your availability and therapist preference so our team can coordinate the consultation." },
          { title: "Decide after the conversation", body: "Use the consultation to ask about fit, approach, fees, and scheduling before choosing what comes next." },
        ]}
      />
    ),
  },
  {
    question: "Know the cost before you book.",
    answer: (
      <>
        <p>The consultation is a short phone conversation to ask about fit, approach, fees, scheduling, and what working together could look like.</p>
        <p>
          Individual sessions are {THERAPY_PRICE_RANGE}, depending on the therapist. We confirm your fee before your first paid session. Direct billing with {directBillingProviderNames()} is
          available for eligible services; you pay any amount your plan doesn&apos;t cover.
        </p>
        <p>Private psychotherapy is not covered by OHIP. Official receipts list the treating professional’s designation (RP or RSW) for other insurers.</p>
      </>
    ),
  },
  { ...DIRECT_BILLING_FAQ, answer: <>{DIRECT_BILLING_FAQ.answer}<p><Link href="/insurance" className="vs-link">Read the insurance guide</Link></p></> },
  {
    question: "Looking for OHIP-covered psychotherapy?",
    answer: (
      <p>
        Valisen is preparing to offer physician-provided psychotherapy. Join the waitlist and learn how referrals work.{" "}
        <Link href="/ohip-psychotherapy" className="vs-link">OHIP psychotherapy waitlist</Link>
      </p>
    ),
  },
];

export default function HomePage() {
  const everyoneOpen = activeTherapists.every((therapist) => therapist.acceptingNewClients);
  return (
    <SiteShell sticky={<StickyBook label="Book a free call" href={MATCHING_FORM_URL} page="homepage" />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      <FunnelPageAnalytics page="homepage" observePricing observeInsurance />

      <section className="vs-top" id="therapist-comparison" data-home-hero>
        <div className="vs-sec hero one" style={{ paddingBottom: 32 }}>
          <h1 className="vs-h1 home">Online therapy in Ottawa and across Ontario</h1>
          <p className="vs-h1sub" style={{ gridColumn: "1 / -1" }}>Finding the right therapist shouldn&apos;t feel like another problem to solve.</p>
          <p className="vs-lead">Start with what has been feeling difficult. We&apos;ll narrow the options, show you the price upfront, and help you book a free 20-minute consultation with a regulated therapist.</p>
          <div>
            <div className="vs-act">
              <BookPill href={MATCHING_FORM_URL} page="homepage" placement="hero_primary" />
              <CallPill page="homepage" />
            </div>
            <PriceNote />
          </div>
        </div>
        <TherapistStrip people={stripPeople()} page="homepage" />
        <p className="vs-note vs-sec" style={{ paddingTop: 20, paddingBottom: 40 }}>
          Fees are for one 50-minute individual session.{everyoneOpen ? " Everyone here is taking new clients." : ""} We also work in{" "}
          {getLiveLanguagePages().map((page, index, all) => (
            <span key={page.path}>
              {index === 0 ? "" : index === all.length - 1 ? " and " : ", "}
              <Link href={page.path} className="vs-link">{page.language}</Link>
            </span>
          ))}.
        </p>
      </section>

      <HelpLinks />

      <Quiz page="homepage" />

      <section id="pricing" className="vs-sec vs-duo">
        <div className="vs-stack s">
          <h2 className="vs-h2">What it costs</h2>
          <p className="vs-lead">Have benefits through work or school? You may pay much less. We confirm your fee before your first paid session.</p>
          <div className="vs-act"><Link href="/insurance#what-you-would-pay" className="vs-pill">See what you&apos;d pay</Link></div>
          <p className="vs-p s"><Link href="/faq/therapy-cost-ottawa" className="vs-link">Therapy costs in Ottawa and Ontario</Link> · <Link href="/faq/couples-therapy-cost-ontario" className="vs-link">Couples fees</Link></p>
        </div>
        <PriceTable />
      </section>

      <section id="insurance" className="vs-acc">
        <div className="vs-sec" style={{ paddingBottom: 48 }}><h2 className="vs-hb">We bill your insurer</h2></div>
        <InsurerStrips />
        <div className="vs-sec vs-stack m" style={{ paddingTop: 48 }}>
          <InsurerToggle row bookingHref={getConsultationRequestUrl(null, "insurance")} openLabel="Check your insurer" closeLabel="Hide insurers">
            <p className="vs-lead vs-lead24" style={{ maxWidth: "30em" }}>If your plan is eligible, we send the claim and you pay only what it doesn&apos;t cover. Not on our list? You get an official receipt to claim yourself.</p>
          </InsurerToggle>
          <p className="vs-p s"><Link href="/insurance#direct-billing" className="vs-link">Psychotherapy insurance and direct billing</Link></p>
        </div>
      </section>

      <CareAccessBand />
      <div className="vs-light" style={{ paddingBottom: 40 }}>
        <p className="vs-p s vs-sec" style={{ paddingTop: 0, paddingBottom: 0 }}>
          Looking for OHIP-covered care? Private psychotherapy is not covered by OHIP, and you can{" "}
          <Link href="/ohip-psychotherapy" className="vs-link">join the OHIP physician psychotherapy waitlist</Link>.
        </p>
      </div>

      <section className="vs-navy" aria-labelledby="physicians">
        <div className="vs-sec vs-duo">
          <h2 id="physicians" className="vs-h2">Trusted by physicians across Ottawa.</h2>
          <div className="vs-stack s">
            <p className="vs-lead">
              Family doctors and physicians throughout Ottawa refer their patients to Valisen. They count on us for timely access, regulated clinicians and care their patients can start
              without a waitlist.
            </p>
            <p className="vs-p s">Referring clinicians can send referrals electronically by secure OceanMD eReferral. Referrals are also accepted by fax. Fax referrals: <span style={{ whiteSpace: "nowrap" }}>{CLINIC_CONTACT.faxDisplay}</span></p>
            {/* Plain anchor: /referrals has its own layout and security headers. */}
            <div className="vs-act"><a href="/referrals" className="vs-pill line">Information for healthcare providers</a></div>
          </div>
        </div>
      </section>

      <Questions heading="The practical questions, answered first." items={FAQS} />

      <section className="vs-light" aria-labelledby="how-we-work">
        <div className="vs-sec vs-stack m">
          <div className="vs-stack s">
            <h2 id="how-we-work" className="vs-h2 s">A focused team, with the essentials visible.</h2>
            <p className="vs-p">Availability, areas of practice, languages, format and session fees for every clinician, side by side, before you open a single profile.</p>
            <div className="vs-act"><LinkPill href="/therapists">Compare the team</LinkPill></div>
          </div>
          <Dropdowns level="h2" items={HOW_WE_WORK} />
        </div>
      </section>

      <HowToStart page="homepage" title="Ready to meet a therapist—or still deciding?">
        <p className="vs-p">Request a free consultation, or compare every therapist’s areas, availability, and fee. Find the therapist who feels right—without the endless search.</p>
      </HowToStart>
    </SiteShell>
  );
}
