import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle } from "lucide-react";
import BookingNote from "./BookingNote";
import EmbeddedConsultationForm from "./EmbeddedConsultationForm";
import Footer from "./Footer";
import InsuranceBand from "./InsuranceBand";
import StickyBookingBar from "./StickyBookingBar";
import TrackedLink from "./TrackedLink";
import NavBar from "./NavBar";
import { MATCHING_CTA_LABEL, MATCHING_FORM_URL, YOUTH_REQUEST_URL } from "@/lib/intake";
import { getLiveSpecialties, therapistsForSpecialty, type SpecialtyPageData } from "@/lib/specialties";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import CareAccess from "./home/CareAccess";
import { breadcrumbSchema, jsonLd } from "@/lib/seo";
import { absoluteUrl } from "@/lib/siteConfig";
import FeaturedTherapists from "./FeaturedTherapists";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import {
  CONSULTATION_DURATION_MINUTES,
  THERAPY_PRICE_RANGE,
  formatTherapySession,
  getVerifiedLanguages,
  joinList,
  seesCouples,
  type ConcernTag,
  type Therapist,
} from "@/lib/therapists";

const EXPECTATIONS = [
  {
    n: "01",
    title: "Initial sessions",
    body: "Your therapist makes space to understand your situation, your history, and what you're hoping to work through.",
  },
  {
    n: "02",
    title: "Building the work",
    body: "Together you set goals and explore approaches that fit you. Therapy is collaborative - your therapist follows your lead.",
  },
  {
    n: "03",
    title: "Ongoing support",
    body: "Therapy is shaped around your goals, comfort level, and the kind of support that feels right for you.",
  },
];

/** Shown on every specialty page, after that page's own questions. */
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

export default function SpecialtyPage({ specialty }: { specialty: SpecialtyPageData }) {
  const therapists = therapistsForSpecialty(specialty);
  const forYouth = specialty.population === "children-6-plus" || specialty.population === "teens";
  const requestUrl = forYouth ? YOUTH_REQUEST_URL : MATCHING_FORM_URL;
  const faqs = [
    ...(specialty.faqs ?? []),
    ...SHARED_FAQS.map((faq, index) =>
      forYouth && index === 0 ? { ...faq, answer: costAnswer(therapists) } : faq,
    ),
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
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
  const forCouples = specialty.concernTags.includes("couples-therapy");
  const endsWithForm = forCouples || Boolean(specialty.booking);
  const related = getLiveSpecialties().filter((item) => item.slug !== specialty.slug);
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(pageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: specialty.name, path: `/${specialty.slug}` },
          ])),
        }}
      />
      <NavBar bookingHref={specialty.booking ? "#book" : undefined} />
      <Hero specialty={specialty} requestUrl={specialty.booking ? "#book" : requestUrl} />
      <WhatItIs specialty={specialty} />
      {specialty.reasons ? <Reasons reasons={specialty.reasons} /> : null}
      {specialty.guides ? <Guides guides={specialty.guides} /> : null}
      <Therapists specialty={specialty} therapists={therapists} />
      {specialty.focus ? <Focus focus={specialty.focus} /> : null}
      {forCouples ? <CouplesLinks /> : null}
      {specialty.details ? <Details details={specialty.details} /> : null}
      <WhatToExpect steps={specialty.steps} />
      {forYouth ? <YouthCrisisLines /> : null}
      <CareAccess />
      {/* This page ends with the booking form itself. */}
      {endsWithForm ? null : <DarkCta requestUrl={requestUrl} />}
      <InsuranceBand />
      <FAQ faqs={faqs} reading={specialty.reading} />
      <nav aria-labelledby="related-services-heading" className="border-t border-hairline bg-canvas py-14">
        <div className="container-v">
          <h2 id="related-services-heading" className="font-serif text-[26px] font-medium text-ink">
            Other ways we can help
          </h2>
          <ul className="mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <li key={item.slug}>
                <Link href={`/${item.slug}`} className="flex min-h-11 items-center gap-2 border-b border-hairline text-[14.5px] text-ink no-underline hover:text-teal">
                  {item.name}
                  <ArrowRight size={14} className="ml-auto text-teal" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      {forCouples ? (
        <EmbeddedConsultationForm
          heading="Book your free consultation"
          intro="Come with your partner or on your own. Send your details, then pick a time for your call."
        />
      ) : null}
      {specialty.booking ? (
        <>
          <EmbeddedConsultationForm
            {...specialty.booking}
            therapists={therapists.map(({ slug, name, languages }) => ({ slug, name, languages }))}
          />
          <StickyBookingBar label="Book a free call" />
        </>
      ) : null}
      <Footer />
    </main>
  );
}

function Hero({ specialty, requestUrl }: { specialty: SpecialtyPageData; requestUrl: string }) {
  return (
    <section className="flex min-h-[88vh] flex-col justify-center bg-canvas">
      <div className="container-v grid w-full grid-cols-1 items-center gap-12 py-20 md:grid-cols-[1.02fr_0.98fr] md:py-28">
        <div>
          <span className="badge-outline-teal mb-6">OTTAWA AND ONTARIO</span>
          <h1 className="mb-6 font-serif text-[40px] font-medium leading-[1.05] tracking-[-1.5px] text-ink md:text-v3xl">
            {specialty.headline}
          </h1>
          <p className="max-w-[590px] text-vbase leading-[1.6] text-ink-secondary">
            {specialty.subtext}
          </p>
          <p className="mt-5 max-w-[620px] text-[12px] leading-[1.6] text-ink-secondary">
            {requestUrl === YOUTH_REQUEST_URL
              ? "Online sessions with a Registered Psychotherapist, for families anywhere in Ontario."
              : "Online sessions with Registered Psychotherapists and Registered Social Workers across Ontario."}
          </p>
        </div>
        <div className="mx-auto w-full max-w-[520px]">
          <ConsultationPanel requestUrl={requestUrl} />
        </div>
      </div>
    </section>
  );
}

function WhatItIs({ specialty }: { specialty: SpecialtyPageData }) {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-v grid grid-cols-1 gap-10 md:grid-cols-[0.9fr_1.1fr]">
        <div>
          <span className="badge-outline-teal mb-5">WHAT IT IS</span>
          <h2 className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
            {specialty.headings?.whatItIs ?? `Understanding ${specialty.topic}`}
          </h2>
        </div>
        <div className="space-y-5 text-[15px] leading-[1.7] text-ink-secondary">
          {specialty.whatItIs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

function Reasons({ reasons }: { reasons: NonNullable<SpecialtyPageData["reasons"]> }) {
  return (
    <section className="bg-canvas py-16 md:py-24">
      <div className="container-v">
        <h2 className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
          {reasons.heading}
        </h2>
        <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
          {reasons.items.map((item) => (
            <li key={item} className="border-t border-black/[0.08] py-4 text-[15.5px] leading-7 text-ink">
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-[680px] text-[14px] leading-6 text-ink-secondary">
          This list isn&apos;t a diagnosis, and you don&apos;t need to match any of it to get in touch.
        </p>
      </div>
    </section>
  );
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
  const relevant = therapist.specialties.filter((item) =>
    words.some((word) => item.toLowerCase().includes(word)),
  );
  const rest = therapist.specialties.filter((item) => !relevant.includes(item));
  return [...relevant, ...rest].slice(0, 4).join(", ");
}

function Therapists({ specialty, therapists }: { specialty: SpecialtyPageData; therapists: Therapist[] }) {
  if (therapists.length === 0) return null;
  const languages = getVerifiedLanguages(therapists);
  const couples = therapists.filter(seesCouples).map((therapist) => therapist.name.split(" ")[0]);
  return (
    <section id="therapists" className="scroll-mt-24 bg-[#E7EFE9] py-16 md:py-24" aria-labelledby="specialty-therapists-heading">
      <div className="container-v">
        <div className="max-w-[720px]">
          <h2 id="specialty-therapists-heading" className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
            {specialty.headings?.therapists ?? `Therapists who work with ${specialty.topic}`}
          </h2>
          <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
            {specialty.therapistIntro}
            {specialty.concernTags.includes("couples-therapy") && couples.length > 0
              ? ` ${joinList(couples)} see couples as well as individuals.`
              : ""}
            {languages.length > 1 ? ` Sessions are available in ${joinList(languages)}.` : ""}
          </p>
        </div>
        <div className="mt-9">
          <FeaturedTherapists
            therapists={therapists}
            display={(therapist) => ({ focus: relevantFocus(therapist, specialty.concernTags) })}
          />
        </div>
        <Link href="/therapists" className="mt-7 inline-flex min-h-11 items-center gap-2 text-[14.5px] font-semibold text-teal-dark no-underline hover:underline">
          Compare the whole team
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function Focus({ focus }: { focus: NonNullable<SpecialtyPageData["focus"]> }) {
  return (
    <section className="bg-canvas py-16 md:py-24">
      <div className="container-v grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
        <h2 className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
          {focus.heading}
        </h2>
        <dl>
          {focus.items.map((item) => (
            <div key={item.title} className="border-t border-black/[0.08] py-5 last:pb-0">
              <dt className="font-serif text-[21px] font-medium text-ink">{item.title}</dt>
              <dd className="mt-2 text-[15.5px] leading-7 text-ink-secondary">{item.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Articles grouped by what the visitor is going through. */
function Guides({ guides }: { guides: NonNullable<SpecialtyPageData["guides"]> }) {
  return (
    <section className="bg-white py-16 md:py-24" aria-labelledby="guides-heading">
      <div className="container-v">
        <h2 id="guides-heading" className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
          {guides.heading}
        </h2>
        <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
          {guides.items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="group flex h-full items-start justify-between gap-5 border-t border-black/10 py-6 no-underline">
                <span>
                  <span className="block font-serif text-[21px] font-medium leading-[1.3] text-ink group-hover:text-teal-dark">{item.quote}</span>
                  <span className="mt-1.5 block text-[15.5px] leading-6 text-ink-secondary">{item.label}</span>
                </span>
                <ArrowRight size={17} className="mt-1.5 shrink-0 text-teal" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Details({ details }: { details: NonNullable<SpecialtyPageData["details"]> }) {
  return (
    <section className="bg-white pt-16 md:pt-24">
      <div className="container-v space-y-14">
        {details.map((item) => (
          <div key={item.heading} className="grid gap-5 lg:grid-cols-[0.7fr_1.3fr] lg:gap-10">
            <h2 className="font-serif text-[28px] font-medium leading-[1.15] tracking-[-0.6px] text-ink md:text-[34px]">{item.heading}</h2>
            <div className="max-w-[700px] space-y-4 text-[16.5px] leading-[1.75] text-ink-secondary">
              {item.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {item.link ? (
                <p>
                  <Link href={item.link.href} className="font-semibold text-teal-dark underline underline-offset-2 hover:text-teal">{item.link.label}</Link>
                </p>
              ) : null}
              {item.source ? (
                <p className="text-[14.5px]">
                  Source:{" "}
                  <a href={item.source.href} target="_blank" rel="noopener noreferrer" className="text-teal-dark underline underline-offset-2">{item.source.label}</a>
                </p>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function CouplesLinks() {
  return (
    <section className="bg-white pt-16 md:pt-24" aria-labelledby="couples-links-heading">
      <div className="container-v">
        <h2 id="couples-links-heading" className="font-serif text-[28px] font-medium leading-[1.15] text-ink md:text-[36px]">
          Looking for something specific?
        </h2>
        <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
          {getLiveCouplesPages().map((page) => (
            <li key={page.slug}>
              <Link href={`/${page.slug}`} className="flex min-h-[60px] items-center justify-between gap-4 border-b border-black/10 text-[17px] font-medium text-ink no-underline hover:text-teal-dark">
                {page.linkText}
                <ArrowRight size={16} className="shrink-0 text-teal" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Youth Services Bureau number from ysb.ca, checked December 2026. */
function YouthCrisisLines() {
  return (
    <section className="bg-canvas pt-14" aria-labelledby="youth-crisis-heading">
      <div className="container-v max-w-[900px]">
        <div className="border-s-2 border-gold ps-5">
          <h2 id="youth-crisis-heading" className="text-[16px] font-semibold text-ink">If a young person needs help right now</h2>
          <p className="mt-2 text-[15px] leading-7 text-ink-secondary">
            Valisen isn&apos;t an emergency service. In Ottawa and Eastern Ontario, the Youth Services Bureau crisis line is
            open day and night at <a href="tel:613-260-2360" className="font-medium text-teal-dark underline underline-offset-2">613-260-2360</a>.
            Anywhere in Canada, call Kids Help Phone at <a href="tel:1-800-668-6868" className="font-medium text-teal-dark underline underline-offset-2">1-800-668-6868</a>{" "}
            or text CONNECT to 686868, or call or text 9-8-8. If someone is in immediate danger, call 911.
          </p>
        </div>
      </div>
    </section>
  );
}

function WhatToExpect({ steps }: { steps?: SpecialtyPageData["steps"] }) {
  const items = steps?.map((step, index) => ({ ...step, n: `0${index + 1}` })) ?? EXPECTATIONS;
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-v">
        <div className="mb-12 max-w-[660px]">
          <span className="badge-outline-teal mb-5">WHAT TO EXPECT</span>
          <h2 className="font-serif text-[34px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
            From first session to feeling supported
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.n}
              className="rounded-card border-[0.5px] border-hairline bg-white p-7"
            >
              <div className="mb-5 font-serif text-[28px] font-medium text-teal">{item.n}</div>
              <h3 className="mb-4 font-serif text-vlg font-medium text-ink">{item.title}</h3>
              <p className="text-[14px] leading-[1.6] text-ink-secondary">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function DarkCta({ requestUrl }: { requestUrl: string }) {
  const forYouth = requestUrl === YOUTH_REQUEST_URL;
  return (
    <section className="bg-teal-dark py-16 md:py-24">
      <div className="container-v text-center">
        <h2 className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-1px] text-canvas md:text-v2xl">
          {forYouth ? "Start with a free call" : "Compare your next-step options"}
        </h2>
        <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-[1.6] text-canvas/80">
          {forYouth
            ? "Tell us a little about what's been going on. You don't need to have it all figured out."
            : "Request a consultation or call us if you would like help choosing a therapist."}
        </p>
        <div className="mt-8">
          <Link
            href={requestUrl}
            className="btn border border-canvas/80 bg-transparent text-canvas hover:bg-canvas hover:text-ink"
          >
            {MATCHING_CTA_LABEL}
            <ArrowRight size={16} className="ml-2" aria-hidden="true" />
          </Link>
          <BookingNote dark className="mx-auto mt-4 max-w-[520px]" />
        </div>
      </div>
    </section>
  );
}

function ConsultationPanel({ requestUrl }: { requestUrl: string }) {
  const forYouth = requestUrl === YOUTH_REQUEST_URL;
  return (
    <div className="rounded-card border-[0.5px] border-hairline bg-white p-6 shadow-card md:p-8">
      <div className="mb-6">
        <div className="mb-1.5 text-vxs font-semibold uppercase tracking-[1.5px] text-teal">
          Free Consultation
        </div>
        <h2 className="font-serif text-[30px] font-medium leading-[1.12] tracking-[-0.6px] text-ink">
          Talk to a therapist before you decide.
        </h2>
        <p className="mt-3 text-[14px] leading-[1.6] text-ink-secondary">
          {forYouth
            ? "Send a short request and we'll arrange a time that works for you."
            : "Send a short request and pick a time, or let our team call you. We can help you choose a therapist if you're not sure."}
        </p>
      </div>
      <div className="space-y-3 border-y border-hairline py-5">
        {[
          `${CONSULTATION_DURATION_MINUTES}-minute phone call, at no cost`,
          "No doctor's referral needed",
          "No detailed clinical history needed",
        ].map((item) => (
          <div key={item} className="flex items-center gap-2.5">
            <CheckCircle size={15} className="shrink-0 text-teal" aria-hidden="true" />
            <span className="text-[13px] text-ink-secondary">{item}</span>
          </div>
        ))}
      </div>
      <TrackedLink href={requestUrl} event="consultation_request_clicked" page="sitewide" placement="consultation_primary" className="btn-primary mt-6 w-full justify-center">
        <CalendarDays size={16} className="mr-2" aria-hidden="true" />
        {MATCHING_CTA_LABEL}
      </TrackedLink>
      <BookingNote className="mt-4" />
    </div>
  );
}

function FAQ({ faqs, reading }: { faqs: Array<{ question: string; answer: string }>; reading?: SpecialtyPageData["reading"] }) {
  return (
    <section className="bg-white py-16 md:py-24">
      <div className="container-v max-w-[800px]">
        <div className="mb-8 text-center">
          <span className="badge-outline-teal mb-5">FAQ</span>
          <h2 className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-1px] text-ink md:text-v2xl">
            Common questions
          </h2>
        </div>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-card border-[0.5px] border-hairline bg-white p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-vlg font-medium text-ink">
                {faq.question}
                <span className="text-teal transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-4 text-[14px] leading-[1.7] text-ink-secondary">{faq.answer}</p>
            </details>
          ))}
        </div>
        {reading && reading.length > 0 ? (
          <div className="mt-10">
            <h3 className="text-[15px] font-semibold text-ink">Read more</h3>
            <ul className="mt-2">
              {reading.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center gap-2 text-[14.5px] font-medium text-teal-dark underline underline-offset-2 hover:text-teal">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
