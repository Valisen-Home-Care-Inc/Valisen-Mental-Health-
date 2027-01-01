import { notFound } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import EmbeddedConsultationForm from "@/components/EmbeddedConsultationForm";
import { Say, faqSchema } from "@/components/LanguagePageParts";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import { siteProfile, stripPeople } from "@/components/site/team";
import { BookPill, CallPill, Closing, Dropdowns, Faces, GoList, Hero, PriceNote, Questions, type Faq } from "@/components/site/ui";
import {
  COUPLES_FAQS,
  getLiveCouplesPages,
  therapistsForCouplesPage,
  type CouplesPageData,
} from "@/lib/couplesPages";
import type { SpecificTherapistSlug } from "@/lib/intake";
import { breadcrumbSchema, jsonLd } from "@/lib/seo";
import { SITE_URL, absoluteUrl } from "@/lib/siteConfig";
import { COUPLES_SESSIONS } from "@/lib/therapists";

/** From each person's own profile in lib/therapists.ts. */
const NOTES: Record<string, string> = {
  "rachel-chen": "Rachel has completed Level 1 and Level 2 training in Gottman Method Couples Therapy. She works from an attachment and relational approach.",
  "tim-kahtava": "Tim has more than 20 years of experience with individuals, couples and families. His style is practical and focused on skills you can use at home.",
  "ryann-simpson": "Ryann helps couples look at the patterns between them and how they communicate, and aims for you to leave with something you can use.",
};

/** The couples side of each profile's listed areas of support. */
const FOCUS: Record<string, string> = {
  "rachel-chen": "Couples, attachment, family concerns, cultural concerns",
  "tim-kahtava": "Couples therapy, family therapy, life transitions",
  "ryann-simpson": "Relationship challenges, boundaries and communication, life transitions",
};

const COUPLES_PARENT = { name: "Relationship and couples counselling", path: "/relationship-counselling-ottawa" };

export default function CouplesPage({ page, children }: { page: CouplesPageData; children?: ReactNode }) {
  const therapists = therapistsForCouplesPage(page);
  if (therapists.length === 0) notFound();
  const path = `/${page.slug}`;
  const faqs = [...page.faqs, ...COUPLES_FAQS];
  const related = getLiveCouplesPages().filter((item) => item.slug !== page.slug);
  const onlyTherapist = therapists.length === 1 ? (therapists[0].slug as SpecificTherapistSlug) : undefined;

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: page.name,
    serviceType: page.topic,
    description: page.metaDescription,
    url: absoluteUrl(path),
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: { "@type": "AdministrativeArea", name: "Ontario, Canada" },
    ...(page.language ? { availableLanguage: ["English", page.language] } : {}),
    offers: COUPLES_SESSIONS.map((session) => ({
      "@type": "Offer",
      name: `Couples session, ${session.minutes} minutes`,
      price: session.price,
      priceCurrency: "CAD",
    })),
  };

  const researchItems: Faq[] = page.research
    ? [{
        question: page.research.heading,
        answer: (
          <>
            {page.research.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p style={{ fontSize: 18 }}>Source: <a href={page.research.source.href} target="_blank" rel="noopener noreferrer" className="vs-link">{page.research.source.label}</a></p>
          </>
        ),
      }]
    : [];

  return (
    <SiteShell bookingHref="#book" sticky={<StickyBook label="Book a free call" />}>
      {[
        serviceSchema,
        faqSchema(faqs, "en-CA"),
        breadcrumbSchema([{ name: "Home", path: "/" }, COUPLES_PARENT, { name: page.name, path }]),
      ].map((schema, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ))}

      <Hero
        title={page.h1}
        size="sm"
        back={{ href: COUPLES_PARENT.path, label: "Relationship and couples counselling" }}
        lead={<>{page.native ? <span lang={page.native.lang} style={{ display: "block", fontSize: 30, fontWeight: 700, marginBottom: 14 }}>{page.native.text}</span> : null}{page.lead}</>}
        actions={<><BookPill href="#book" look="ink" placement="hero_primary" className="vs-only-phone">Book a free 20-minute call</BookPill><CallPill /></>}
        note={
          <PriceNote>
            {`Then $${COUPLES_SESSIONS[0].price} a session, total for both of you.`}{" "}
            <Link href="/faq/couples-therapy-cost-ontario" className="vs-link">Couples therapy fees</Link> ·{" "}
            <Link href="/faq/therapy-cost-ottawa" className="vs-link">Individual therapy costs</Link>
          </PriceNote>
        }
        aside={
          <EmbeddedConsultationForm
            card
            heading={page.native ? <span lang={page.native.lang}>{page.bookingHeading}</span> : page.bookingHeading}
            intro={page.bookingIntro}
            privacyNote={page.bookingPrivacy}
            therapistSlug={onlyTherapist}
          />
        }
      >
        <Faces therapists={therapists} />
      </Hero>

      <section id="therapists" className="vs-navy" aria-labelledby="couples-therapists">
        <div className="vs-sec vs-stack s" style={{ paddingBottom: 32 }}>
          <h2 id="couples-therapists" className="vs-h2">{onlyTherapist ? "Who you'll meet" : "Therapists who see couples"}</h2>
          <p className="vs-p">{COUPLES_SESSIONS.map((session) => `$${session.price} for ${session.minutes} minutes`).join(", or ")}. That&apos;s the total for both of you. By video, anywhere in Ontario, with no referral. Evenings and weekends available, depending on the therapist. Registered in Ontario and accepting new clients. Not sure who to pick? Book the free call and we&apos;ll help you choose.</p>
        </div>
        <TherapistStrip
          people={stripPeople(therapists, (therapist) => ({
            fee: `$${COUPLES_SESSIONS[0].price}`,
            works: FOCUS[therapist.slug] ? `${FOCUS[therapist.slug]}.` : siteProfile(therapist).strip,
          }))}
          service="couples"
        />
        <div className="vs-sec vs-stack s" style={{ paddingTop: 28, paddingBottom: 48 }}>{therapists.map((therapist) => NOTES[therapist.slug] ? <p key={therapist.slug} className="vs-p s">{NOTES[therapist.slug]}</p> : null)}</div>
      </section>

      <section>
        <div className="vs-sec vs-duo">
          <div className="vs-stack s">
            <h2 className="vs-h2">{page.recognise.heading}</h2>
            <p className="vs-p">{page.recognise.intro}</p>
            <div className="vs-act"><BookPill href="#book" /></div>
          </div>
          <ul className="vs-feel">{page.recognise.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>

      {page.sections.map((section, index) => (
        <Say key={section.heading} heading={section.heading} light={index % 2 === 1}>
          {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.points?.map((point) => (
            <div key={point.title}>
              <h3 className="vs-h3 s">{point.title}</h3>
              <p>{point.body}</p>
            </div>
          ))}
          {index === page.sections.length - 1 ? (
            <p>
              Looking for broader <Link href={COUPLES_PARENT.path} className="vs-link">couples and marriage counselling in Ottawa</Link>? Explore relationship counselling.
            </p>
          ) : null}
        </Say>
      ))}

      {children}

      <Quiz />

      {researchItems.length > 0 ? (
        <section>
          <div className="vs-sec vs-stack"><h2 className="vs-h2">Research context</h2><Dropdowns items={researchItems} /></div>
        </section>
      ) : null}

      <SafetyNote />

      <Questions items={faqs}>
        <GoList
          half
          items={[...page.reading, ...related.map((item) => ({ href: `/${item.slug}`, label: item.linkText })), { href: COUPLES_PARENT.path, label: "Relationship counselling in Ottawa" }].map((link) => ({ href: link.href, title: link.label }))}
        />
      </Questions>

      <Closing title={page.bookingHeading} actions={<><BookPill href="#book" look="ink" placement="final_primary" /><CallPill /></>}>
        20 minutes, by phone. Come together or on your own.
      </Closing>
    </SiteShell>
  );
}

/** Helpline number from ontario.ca and canada.ca, checked December 2026. */
function SafetyNote() {
  return (
    <section className="vs-light" aria-labelledby="safety-heading">
      <div className="vs-sec tight vs-duo">
        <h2 id="safety-heading" className="vs-h3">If you don&apos;t feel safe with your partner</h2>
        <p className="vs-p">
          Couples therapy usually isn&apos;t the right place to start if your partner hurts, threatens or controls you.
          Ask for an individual consultation instead. The Assaulted Women&apos;s Helpline is free, open day and night
          across Ontario, at <a href="tel:1-866-863-0511" className="vs-link" style={{ whiteSpace: "nowrap" }}>1-866-863-0511</a>. Anyone can call{" "}
          <a href="tel:211" className="vs-link">211</a> to find local support. If you&apos;re in immediate danger, call 911.
        </p>
      </div>
    </section>
  );
}
