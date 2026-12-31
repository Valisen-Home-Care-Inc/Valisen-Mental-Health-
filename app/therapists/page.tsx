import type { Metadata } from "next";
import Link from "next/link";
import FunnelPageAnalytics from "@/components/FunnelPageAnalytics";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import { firstName, stripPeople } from "@/components/site/team";
import { liveTopics } from "@/components/site/topics";
import { BookPill, CallPill, Dropdowns, Hero, HowToStart, InsuranceBand, PriceNote } from "@/components/site/ui";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { getSpecialty, therapistsForSpecialty } from "@/lib/specialties";
import { THERAPY_PRICE_RANGE_SHORT, getActiveTherapists, getTherapistsByConcern, getTherapistsByLanguage, type Therapist } from "@/lib/therapists";

export const metadata: Metadata = pageMetadata({
  path: "/therapists",
  title: "Find an Online Therapist in Ottawa & Ontario | Valisen Mental Health",
  description:
    `Compare registered therapists by specialty, language, fee (${THERAPY_PRICE_RANGE_SHORT}) and who they see. Online sessions in Ottawa and across Ontario.`,
  absoluteTitle: true,
  keywords: [
    "online therapist Ottawa",
    "virtual therapist Ontario",
    "registered psychotherapist Ontario",
    "Arabic-speaking therapist Ontario",
    "Mandarin-speaking therapist Ontario",
    "French-speaking therapist Ontario",
  ],
});

const therapists = getActiveTherapists();

const DIRECTORY_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Valisen Mental Health therapists",
  numberOfItems: therapists.length,
  itemListElement: therapists.map((therapist, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: `https://valisenmentalhealth.com${therapist.profileUrl}`,
    name: `${therapist.name}, ${therapist.credentials}`,
  })),
};

const BREADCRUMBS = breadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Therapists", path: "/therapists" },
]);

function Names({ people }: { people: Therapist[] }) {
  return (
    <>
      {people.map((therapist, index) => (
        <span key={therapist.slug}>{index === 0 ? "" : ", "}<Link href={therapist.profileUrl} className="vs-link">{firstName(therapist)}</Link></span>
      ))}
    </>
  );
}

export default function TherapistsPage() {
  const rows = [
    ...liveTopics().map((topic) => ({ key: topic.slug, label: <Link href={`/${topic.slug}`} style={{ textDecoration: "none" }}>{topic.name}</Link>, people: therapistsForSpecialty(getSpecialty(topic.slug)!) })),
  ].filter((row) => row.people.length > 0);
  return (
    <SiteShell sticky={<StickyBook label="Book a free call" href={MATCHING_FORM_URL} page="therapist_directory" />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(DIRECTORY_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(BREADCRUMBS) }} />
      <FunnelPageAnalytics page="therapist_directory" />
      <Hero
        title="Pick your therapist"
        sub="Find an online therapist in Ottawa and across Ontario."
        lead="Every session is online, so you can see any of our therapists from home. Compare what they help with, who they see, the languages they speak and what they charge."
        actions={<><BookPill href={MATCHING_FORM_URL} look="ink" page="therapist_directory" placement="hero_booking" /><CallPill page="therapist_directory" /></>}
        note={<PriceNote />}
      />
      <section id="therapist-directory" className="vs-navy" aria-label="Our therapists" style={{ paddingTop: 56 }}>
        <TherapistStrip people={stripPeople()} page="therapist_directory" />
        <p className="vs-note vs-sec" style={{ paddingTop: 28, paddingBottom: 56 }}>Fees are for one 50-minute individual session.</p>
      </section>
      <section>
        <div className="vs-sec vs-duo ln">
          <h2 className="vs-h2">Who helps with what</h2>
          <dl className="vs-rows">
            {rows.map((row) => <div key={row.key} className="vs-row c"><dt>{row.label}</dt><dd><Names people={row.people} /></dd></div>)}
            {getLiveLanguagePages().map((page) => (
              <div key={page.path} className="vs-row c">
                <dt><Link href={page.path} style={{ textDecoration: "none" }}>{page.language} <span lang={page.htmlLang} style={{ fontWeight: 500 }}>{page.nativeName}</span></Link></dt>
                <dd><Names people={getTherapistsByLanguage(page.language)} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="vs-light">
        <div className="vs-sec vs-stack m">
          <div className="vs-stack s">
            <h2 className="vs-h2 s">Price, availability, and fit—before a profile click.</h2>
            <p className="vs-p">Take the short quiz below if you&apos;d like a place to start. It simply brings relevant experience forward. It does not diagnose you, hide other therapists, or claim clinical certainty.</p>
          </div>
          <Dropdowns
            level="h2"
            items={[
              { question: "Compare the practical details", answer: "Review credentials, approach, populations, language, format, jurisdiction, fee, and availability. We give official receipts for possible reimbursement." },
              { question: "Book the therapist you selected", answer: "Send your preferred availability and our team will coordinate the free consultation with you." },
              {
                question: "Prefer a language other than English?",
                answer: (
                  <>
                    <p>See who offers sessions in your language, or read <Link href="/faq/languages-offered" className="vs-link">how therapy works in other languages</Link>.</p>
                    <p>{getLiveLanguagePages().map((page, index) => <span key={page.path}>{index === 0 ? "" : ", "}<Link href={page.path} className="vs-link">{page.label}</Link></span>)}</p>
                  </>
                ),
              },
            ]}
          />
        </div>
      </section>
      <Quiz page="therapist_directory" />
      <InsuranceBand />
      <HowToStart page="therapist_directory" href="/consultation?source=directory_help" title="Still deciding between therapists?">
        <p className="vs-p">Ask Valisen to help you choose a therapist.</p>
      </HowToStart>
    </SiteShell>
  );
}
