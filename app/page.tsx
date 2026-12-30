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
import { BookPill, CallPill, HowToStart, PriceTable, PriceNote } from "@/components/site/ui";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { MATCHING_FORM_URL, getConsultationRequestUrl } from "@/lib/intake";
import { getLiveLanguagePages } from "@/lib/languagePages";
import {
  getActiveTherapists,
  getTherapyPriceSummary,
  THERAPY_PRICE_RANGE_SHORT,
} from "@/lib/therapists";

export const metadata: Metadata = {
  title: "Find a Therapist in Ontario | Fees & Free Consultation",
  description:
    `Compare registered therapists offering online sessions in Ottawa and across Ontario. See fees upfront (${THERAPY_PRICE_RANGE_SHORT}) and book a free 20-minute consultation.`,
  alternates: {
    canonical: "https://valisenmentalhealth.com",
  },
};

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
        text: `${getTherapyPriceSummary(activeTherapists)}. The current fee range and duration are shown with every therapist.`,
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
  const everyoneOpen = activeTherapists.every((therapist) => therapist.acceptingNewClients);
  return (
    <SiteShell sticky={<StickyBook label="Book a free call" href={MATCHING_FORM_URL} page="homepage" />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      <FunnelPageAnalytics page="homepage" observePricing observeInsurance />

      <section className="vs-top" id="therapist-comparison" data-home-hero>
        <div className="vs-sec hero one" style={{ paddingBottom: 32 }}>
          <h1 className="vs-h1 home">Online therapy across Ontario</h1>
          <p className="vs-lead">Start with a free 20-minute phone call. Then see your therapist by video, evenings and weekends included. We can bill your insurer.</p>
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
          <p className="vs-lead">Have benefits through work or school? You may pay much less.</p>
          <div className="vs-act"><Link href="/insurance#what-you-would-pay" className="vs-pill">See what you&apos;d pay</Link></div>
          <p className="vs-p s"><Link href="/faq/therapy-cost-ottawa" className="vs-link">What therapy costs in Ottawa</Link></p>
        </div>
        <PriceTable />
      </section>

      <section id="insurance" className="vs-acc">
        <div className="vs-sec" style={{ paddingBottom: 48 }}><h2 className="vs-hb">We bill your insurer</h2></div>
        <InsurerStrips />
        <div className="vs-sec vs-stack m" style={{ paddingTop: 48 }}>
          <InsurerToggle row bookingHref={getConsultationRequestUrl(null, "insurance")} openLabel="Check your insurer" closeLabel="Hide insurers">
            <p className="vs-lead" style={{ maxWidth: "30em", fontSize: 24 }}>If your plan is eligible, we send the claim and you pay only what it doesn&apos;t cover. Not on our list? You get an official receipt to claim yourself.</p>
          </InsurerToggle>
        </div>
      </section>

      <HowToStart page="homepage" />
    </SiteShell>
  );
}
