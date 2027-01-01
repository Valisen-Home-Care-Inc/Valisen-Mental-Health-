import Link from "next/link";
import { notFound } from "next/navigation";
import EmbeddedConsultationForm from "@/components/EmbeddedConsultationForm";
import { Say } from "@/components/LanguagePageParts";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import TopicPanel from "@/components/site/TopicPanel";
import { goesWith } from "@/components/site/helpGroups";
import { siteProfile, stripPeople } from "@/components/site/team";
import { liveTopics, topicFor } from "@/components/site/topics";
import { BookingHelp, CARE_ACCESS_FAQ, WhatToExpect } from "@/components/site/LiveCopy";
import { Arrow, BookPill, CallPill, Closing, Faces, GoList, Hero, InsuranceBand, PriceNote, Questions, type Faq } from "@/components/site/ui";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { breadcrumbSchema, jsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/siteConfig";
import { getIndexableSpecialties, getSpecialty, isSpecialtyLive, therapistsForSpecialty, type SpecialtyPageData } from "@/lib/specialties";
import {
  CONSULTATION_DURATION_MINUTES,
  COUPLES_SESSION_PRICE,
  THERAPY_PRICE_RANGE,
  formatTherapySession,
  getTherapistsByLanguage,
  getVerifiedLanguages,
  joinList,
  seesCouples,
  type ConcernTag,
  type Therapist,
} from "@/lib/therapists";

const FRENCH_PAGE_LINKS: Partial<Record<string, { href: string; label: string }>> = {
  "anxiety-therapy-ottawa": { href: "/french-speaking-therapists-ontario#anxiete", label: "Thérapie pour l’anxiété en français" },
  "depression-therapy-ottawa": { href: "/french-speaking-therapists-ontario", label: "Thérapie pour la dépression en français" },
  "grief-counselling-ottawa": { href: "/french-speaking-therapists-ontario", label: "Accompagnement du deuil en français" },
  "trauma-therapy-ottawa": { href: "/french-speaking-therapists-ontario", label: "Thérapie du trauma en français" },
  "stress-therapy-ottawa": { href: "/french-speaking-therapists-ontario", label: "Soutien pour le stress en français" },
};

/** Shown on every topic page, after that page's own questions. */
const SHARED_FAQS = [
  {
    question: "How much does therapy cost?",
    answer:
      `Individual sessions are ${THERAPY_PRICE_RANGE}, depending on the therapist. The first ${CONSULTATION_DURATION_MINUTES}-minute consultation is free. Many extended health plans cover part or all of a session, so check your plan for eligible provider types and yearly limits.`,
  },
  {
    question: "Do I need a referral from a doctor?",
    answer:
      "No. You can contact a Registered Psychotherapist or Registered Social Worker yourself. Some benefits plans ask for a referral before they'll reimburse you.",
  },
  {
    question: "Is this covered by OHIP or insurance?",
    answer:
      `Private therapy with our Registered Psychotherapists and Registered Social Workers isn't covered by OHIP. Many extended health plans include it, and Valisen offers direct billing with ${directBillingProviderNames()} for eligible services. If you're looking for OHIP-covered physician psychotherapy, you can join our separate waitlist.`,
  },
];

/** The shared cost answer, with the real fees of the therapists on this page. */
function costAnswer(therapists: Therapist[]): string {
  const fees = Array.from(new Set(therapists.map(formatTherapySession)));
  return `Individual sessions are ${joinList(fees, "or")}. The first ${CONSULTATION_DURATION_MINUTES}-minute phone call is free. Many extended health plans cover dependants, so check that your child is on your plan, which provider types it covers and the yearly limit.`;
}

/** Words that mark a therapist's listed specialty as relevant to a concern tag. */
const TAG_WORDS: Partial<Record<ConcernTag, string[]>> = {
  anxiety: ["anxiety"],
  depression: ["depression"],
  trauma: ["trauma"],
  grief: ["grief"],
  "stress-burnout": ["stress", "burnout"],
  "relationship-challenges": ["relationship"],
  "couples-therapy": ["couples"],
  "self-esteem": ["self-esteem"],
  "perfectionism-people-pleasing": ["perfectionism", "people-pleasing"],
  "life-transitions": ["transition"],
  "cultural-adjustment": ["cultural"],
  adhd: ["adhd"],
};

/** The therapist's own specialties, with the ones this page is about first. */
function relevantFocus(therapist: Therapist, tags: readonly ConcernTag[]): string {
  const words = tags.flatMap((tag) => TAG_WORDS[tag] ?? []);
  const relevant = therapist.specialties.filter((item) => words.some((word) => item.toLowerCase().includes(word)));
  const rest = therapist.specialties.filter((item) => !relevant.includes(item));
  const picked = [...relevant, ...rest].slice(0, 3);
  // "Anxiety, depression, OCD": first word up, the rest down, except short forms like ADHD.
  return picked.map((item, index) => (index === 0 || /^[A-Z]{2}/.test(item) ? item : item.charAt(0).toLowerCase() + item.slice(1))).join(", ");
}

function MoreAnswer({ paragraphs, link, source }: { paragraphs: string[]; link?: { href: string; label: string }; source?: { href: string; label: string } }) {
  return (
    <>
      {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {link ? <p><Link href={link.href} className="vs-link">{link.label}</Link></p> : null}
      {source ? <p style={{ fontSize: 18 }}>Source: <a href={source.href} target="_blank" rel="noopener noreferrer" className="vs-link">{source.label}</a></p> : null}
    </>
  );
}

export default function SpecialtyPage({ specialty }: { specialty: SpecialtyPageData }) {
  if (!isSpecialtyLive(specialty)) notFound();
  const therapists = therapistsForSpecialty(specialty);
  const topic = topicFor(specialty.slug);
  const together = goesWith(specialty.slug);
  const forYouth = specialty.population === "children-6-plus" || specialty.population === "teens";
  const forCouples = specialty.concernTags.includes("couples-therapy");
  const prices = therapists.map((therapist) => therapist.therapySessionPriceMaximum);
  const hasPrices = prices.length > 0;
  const [low, high] = hasPrices ? [Math.min(...prices), Math.max(...prices)] : [0, 0];
  const fees = low === high ? `$${low}` : `$${low} to $${high}`;
  const languages = getVerifiedLanguages(therapists);
  const frenchLink = getTherapistsByLanguage("French").length > 0 ? FRENCH_PAGE_LINKS[specialty.slug] : undefined;
  const indexableSpecialties = new Set(getIndexableSpecialties().map((item) => `/${item.slug}`));
  const visibleReading = specialty.reading?.filter((link) => {
    const slugMatch = /^\/([a-z-]+-(?:ottawa|ontario))$/.exec(link.href);
    if (!slugMatch) return true;
    if (link.href.endsWith("-therapists-ontario") || link.href.includes("couples-therapy-ontario") || link.href.includes("counselling-ontario")) {
      return true;
    }
    return indexableSpecialties.has(link.href);
  });
  const faqs = [
    ...(specialty.faqs ?? []),
    ...SHARED_FAQS.map((faq, index) => (forYouth && index === 0 && hasPrices ? { ...faq, answer: costAnswer(therapists) } : faq)),
  ];
  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    name: specialty.title,
    description: specialty.metaDescription,
    url: absoluteUrl(`/${specialty.slug}`),
    inLanguage: "en-CA",
    about: { "@type": "MedicalTherapy", name: specialty.topic },
    publisher: { "@id": `${absoluteUrl("/")}/#organization` },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
  };
  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: specialty.name, path: `/${specialty.slug}` },
  ]);

  // Secondary practical details kept folded under Questions.
  const secondaryNotes: Faq[] = [];
  if (specialty.reasons) {
    secondaryNotes.push({
      question: specialty.reasons.heading,
      answer: (
        <>
          <ul style={{ listStyle: "disc", paddingLeft: "1.2em", display: "grid", gap: 10 }}>{specialty.reasons.items.map((item) => <li key={item}>{item}</li>)}</ul>
          <p>This list isn&apos;t a diagnosis, and you don&apos;t need to match any of it to get in touch.</p>
        </>
      ),
    });
  }
  const couples = therapists.filter(seesCouples).map((therapist) => therapist.name.split(" ")[0]);
  secondaryNotes.push(CARE_ACCESS_FAQ, {
    question: forYouth ? "Start with a free call" : "Compare your next-step options",
    answer: (
      <>
        <p>
          {forYouth
            ? "Tell us a little about what's been going on. You don't need to have it all figured out."
            : "Request a consultation or call us if you would like help choosing a therapist."}
        </p>
        <BookingHelp />
      </>
    ),
  });
  const related = liveTopics().filter((item) => item.slug !== specialty.slug);
  const audience = specialty.booking?.audience ?? (forYouth ? "youth" : forCouples ? "couples" : "general");

  return (
    <SiteShell bookingHref="#book" sticky={<StickyBook label="Book a free call" />}>
      {[pageSchema, faqSchema, breadcrumbs].map((schema, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ))}

      <Hero
        title={specialty.headline}
        size="sm"
        lead={specialty.subtext}
        actions={<><BookPill href="#book" look="ink" placement="hero_primary" className="vs-only-phone" /><CallPill /></>}
        note={
          hasPrices ? (
            <PriceNote>
              {forCouples ? `Individual sessions ${fees}. Couples from $${COUPLES_SESSION_PRICE}.` : `Then ${fees} a session.`}{" "}
              <Link href="/faq/therapy-cost-ottawa" className="vs-link">Therapy costs in Ottawa and Ontario</Link>
              {forCouples ? (
                <>
                  {" "}·{" "}
                  <Link href="/faq/couples-therapy-cost-ontario" className="vs-link">Couples fees</Link>
                </>
              ) : null}
            </PriceNote>
          ) : (
            <PriceNote>
              <Link href="/faq/therapy-cost-ottawa" className="vs-link">Therapy costs in Ottawa and Ontario</Link>
            </PriceNote>
          )
        }
        aside={
          <EmbeddedConsultationForm
            card
            audience={audience}
            heading={specialty.booking?.heading ?? (forCouples ? "Book your free consultation" : "Book your free call")}
            intro={
              specialty.booking?.intro ??
              (forYouth
                ? "20 minutes, by phone. It's just you and us. Your child doesn't need to be there."
                : "20 minutes, by phone. You don't need to explain everything now.")
            }
            therapists={forCouples ? undefined : therapists.map(({ slug, name, languages: spoken }) => ({ slug, name, languages: spoken }))}
          />
        }
      >
        {therapists.length > 0 ? <Faces therapists={therapists} /> : null}
        {together.length > 0 ? <p className="vs-price vs-lots"><strong>More going on than this?</strong> Most people have a few things at once. One call covers all of it.</p> : null}
      </Hero>

      {therapists.length > 0 ? (
        <section id="therapists" className="vs-navy" aria-labelledby="who">
          <div className="vs-sec vs-stack s" style={{ paddingBottom: 32 }}>
            <h2 id="who" className="vs-h2">{specialty.headings?.therapists ?? `Therapists who work with ${specialty.topic}`}</h2>
            <p className="vs-p">
              {specialty.therapistIntro}
              {forCouples && couples.length > 0 ? ` ${joinList(couples)} see couples as well as individuals.` : ""}
              {languages.length > 1 ? ` Sessions are available in ${joinList(languages)}.` : ""}
            </p>
          </div>
          <TherapistStrip
            people={stripPeople(therapists, (therapist) => ({ works: `${siteProfile(therapist).sees}. ${relevantFocus(therapist, specialty.concernTags)}.` }))}
            service={forYouth ? "child-youth" : undefined}
          />
          <div style={{ height: 48 }} />
        </section>
      ) : null}

      <Say heading={specialty.headings?.whatItIs ?? `Understanding ${specialty.topic}`}>
        <MoreAnswer paragraphs={specialty.whatItIs} />
        {frenchLink ? (
          <p>
            Vous préférez consulter en français?{" "}
            <Link href={frenchLink.href} lang="fr-CA" className="vs-link">{frenchLink.label}</Link>.
          </p>
        ) : null}
      </Say>

      {topic ? (
        <section className="vs-sec" aria-label="Does this sound like you?"><TopicPanel topic={topic} bookingHref="#book" headings hideWork={Boolean(specialty.focus)} /></section>
      ) : null}

      {specialty.focus ? (
        <section className="vs-light" aria-labelledby="focus-heading">
          <div className="vs-sec vs-stack">
            <h2 id="focus-heading" className="vs-h2">{specialty.focus.heading}</h2>
            <div className="vs-rows">
              {specialty.focus.items.map((item) => (
                <div key={item.title} className="vs-row">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {(specialty.details ?? []).map((detail) => (
        <Say key={detail.heading} heading={detail.heading}>
          <MoreAnswer {...detail} />
        </Say>
      ))}

      {together.length > 0 ? (
        <section className="vs-light" aria-labelledby="together">
          <div className="vs-sec tight vs-stack s">
            <h2 id="together" className="vs-h2 s">Often comes with</h2>
            <ul className="vs-with">
              {together.map((link) => <li key={link.href}><Link href={link.href} className="vs-go2">{link.label}<Arrow /></Link></li>)}
              <li><a href="#quiz" className="vs-link">Not sure? Take the one-minute quiz</a></li>
            </ul>
          </div>
        </section>
      ) : null}

      <Quiz />

      {specialty.guides ? (
        <section>
          <div className="vs-sec vs-stack">
            <h2 className="vs-h2">{specialty.guides.heading}</h2>
            <GoList half items={specialty.guides.items.map((item) => ({ href: item.href, title: item.quote, body: item.label }))} />
          </div>
        </section>
      ) : null}

      {forCouples ? (
        <section>
          <div className="vs-sec vs-stack">
            <h2 className="vs-h2">Looking for something specific?</h2>
            <GoList half items={getLiveCouplesPages().map((page) => ({ href: `/${page.slug}`, title: page.linkText }))} />
          </div>
        </section>
      ) : null}

      <WhatToExpect steps={specialty.steps} />

      <InsuranceBand />

      <Questions heading="Common questions" items={[...faqs, ...secondaryNotes]}>
        {visibleReading && visibleReading.length > 0 ? <GoList half items={visibleReading.map((link) => ({ href: link.href, title: link.label }))} /> : null}
        {forYouth ? (
          <p className="vs-p s">
            <strong>If a young person needs help right now:</strong> Valisen isn&apos;t an emergency service. In Ottawa and Eastern Ontario, the Youth Services Bureau crisis line is
            open day and night at <a href="tel:613-260-2360" className="vs-link">613-260-2360</a>. Anywhere in Canada, call Kids Help Phone at{" "}
            <a href="tel:1-800-668-6868" className="vs-link">1-800-668-6868</a> or text CONNECT to 686868, or call or text 9-8-8. If someone is in immediate danger, call 911.
          </p>
        ) : null}
      </Questions>

      <section className="vs-light" aria-labelledby="related">
        <div className="vs-sec tight vs-stack s">
          <h2 id="related" style={{ fontSize: 22, fontWeight: 600 }}>Other ways we can help</h2>
          <p className="vs-big vs-links">
            {related.map((item, index) => {
              const label = getSpecialty(item.slug)?.name ?? item.name;
              const formatted = index === 0 || /^([A-Z]{2}|Muslim)/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1);
              return (
                <span key={item.slug}>{index === 0 ? "" : index === related.length - 1 ? " and " : ", "}<Link href={`/${item.slug}`}>{formatted}</Link></span>
              );
            })}.
          </p>
        </div>
      </section>

      <Closing title="Talk to a therapist before you decide." actions={<><BookPill href="#book" look="ink" placement="final_primary" /><CallPill /></>}>
        {forYouth
          ? "Send a short request and we'll arrange a time that works for you."
          : "Send a short request and pick a time, or let our team call you. We can help you choose a therapist if you're not sure."}{" "}
        It&apos;s a {CONSULTATION_DURATION_MINUTES}-minute phone call, at no cost. No doctor&apos;s referral needed. No detailed clinical history needed.
      </Closing>
    </SiteShell>
  );
}
