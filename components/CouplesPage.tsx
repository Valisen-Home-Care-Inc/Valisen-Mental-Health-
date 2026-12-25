import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import EmbeddedConsultationForm from "@/components/EmbeddedConsultationForm";
import FeaturedTherapists from "@/components/FeaturedTherapists";
import Footer from "@/components/Footer";
import { BODY_TEXT, SECTION_HEADING, TEXT_LINK, faqSchema } from "@/components/LanguagePageParts";
import NavBar from "@/components/NavBar";
import StickyBookingBar from "@/components/StickyBookingBar";
import TrackedLink from "@/components/TrackedLink";
import {
  COUPLES_FAQS,
  getLiveCouplesPages,
  therapistsForCouplesPage,
  type CouplesPageData,
} from "@/lib/couplesPages";
import type { SpecificTherapistSlug } from "@/lib/intake";
import { breadcrumbSchema, jsonLd } from "@/lib/seo";
import { CLINIC_CONTACT, SITE_URL, absoluteUrl } from "@/lib/siteConfig";
import { COUPLES_PRICE_TEXT, COUPLES_SESSIONS } from "@/lib/therapists";

/** From each person's own profile in lib/therapists.ts. */
const NOTES: Record<string, string> = {
  "rachel-chen":
    "Rachel has completed Level 1 and Level 2 training in Gottman Method Couples Therapy. She works from an attachment and relational approach.",
  "tim-kahtava":
    "Tim has more than 20 years of experience with individuals, couples and families. His style is practical and focused on skills you can use at home.",
  "ryann-simpson":
    "Ryann helps couples look at the patterns between them and how they communicate, and aims for you to leave with something you can use.",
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

  return (
    <>
      {[
        serviceSchema,
        faqSchema(faqs, "en-CA"),
        breadcrumbSchema([{ name: "Home", path: "/" }, COUPLES_PARENT, { name: page.name, path }]),
      ].map((schema, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      ))}
      <NavBar bookingHref="#book" />
      <main>
        <section className="bg-[#F4F0E8] py-12 md:py-20">
          <div className="container-v grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-16">
            <div>
              <nav aria-label="Breadcrumb" className="mb-6 text-[14px]">
                <Link href={COUPLES_PARENT.path} className="inline-flex min-h-8 items-center text-teal-dark underline underline-offset-4">
                  {COUPLES_PARENT.name}
                </Link>
              </nav>
              <h1 className="font-serif text-[42px] font-medium leading-[1.05] tracking-[-1.3px] text-ink md:text-[62px]">{page.h1}</h1>
              {page.native ? (
                <p lang={page.native.lang} className="mt-4 text-[22px] font-medium leading-[1.5] text-teal-dark md:text-[26px]">{page.native.text}</p>
              ) : null}
              <p className="mt-5 max-w-[640px] text-[18px] leading-[1.7] text-ink-secondary">{page.lead}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <TrackedLink href="#book" event="consultation_request_clicked" page="sitewide" placement="hero_primary" className="btn-primary min-h-[54px] justify-center px-8 text-[16px]">
                  Book a free 20-minute call
                </TrackedLink>
                <a href={CLINIC_CONTACT.phoneHref} className="btn-outline min-h-[54px] justify-center whitespace-nowrap px-7">
                  Call {CLINIC_CONTACT.phoneDisplay}
                </a>
              </div>
            </div>
            <dl className="border-t border-black/15 text-[15.5px] leading-6">
              {[
                ["Cost", `${COUPLES_PRICE_TEXT}, total for both of you`],
                ["Where", "By video, anywhere in Ontario"],
                ["When", "Evenings and weekends available, depending on the therapist"],
                ["Referral", "Not needed"],
              ].map(([term, detail]) => (
                <div key={term} className="grid grid-cols-[86px_1fr] gap-4 border-b border-black/15 py-3.5">
                  <dt className="text-ink-secondary">{term}</dt>
                  <dd className="font-medium text-ink">{detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="bg-white py-16 md:py-24" aria-labelledby="recognise">
          <div className="container-v grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div>
              <h2 id="recognise" className={SECTION_HEADING}>{page.recognise.heading}</h2>
              <p className={`mt-4 max-w-[440px] ${BODY_TEXT}`}>{page.recognise.intro}</p>
            </div>
            <ul>
              {page.recognise.items.map((item) => (
                <li key={item} className="border-t border-black/10 py-4 font-serif text-[20px] leading-[1.4] text-ink last:border-b md:text-[23px]">{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {children}

        <section className="bg-canvas py-16 md:py-24">
          <div className="container-v space-y-16 md:space-y-20">
            {page.sections.map((section) => (
              <div key={section.heading} className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                <h2 className="font-serif text-[29px] font-medium leading-[1.15] tracking-[-0.6px] text-ink md:text-[36px]">{section.heading}</h2>
                <div className="max-w-[680px] space-y-4">
                  {section.paragraphs.map((paragraph) => <p key={paragraph} className="text-[17px] leading-[1.75] text-ink-secondary">{paragraph}</p>)}
                  {section.points ? (
                    <dl className="pt-2">
                      {section.points.map((point) => (
                        <div key={point.title} className="border-t border-black/10 py-5">
                          <dt className="text-[18px] font-semibold text-ink">{point.title}</dt>
                          <dd className="mt-1.5 text-[16.5px] leading-[1.7] text-ink-secondary">{point.body}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="therapists" className="scroll-mt-20 bg-[#E7EFE9] py-16 md:py-24" aria-labelledby="couples-therapists">
          <div className="container-v">
            <h2 id="couples-therapists" className={SECTION_HEADING}>{onlyTherapist ? "Who you'll meet" : "Therapists who see couples"}</h2>
            <p className={`mb-9 mt-4 max-w-[640px] ${BODY_TEXT}`}>
              Registered in Ontario and accepting new clients. Not sure who to pick? Book the free call and we&apos;ll help you choose.
            </p>
            <FeaturedTherapists
              therapists={therapists}
              forCouples
              display={(therapist) => ({ focus: FOCUS[therapist.slug] ?? therapist.specialties.slice(0, 4).join(", "), session: `Couples: ${COUPLES_PRICE_TEXT}`, note: NOTES[therapist.slug] })}
            />
          </div>
        </section>

        {page.research ? (
          <section className="bg-white py-16 md:py-24">
            <div className="container-v grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
              <h2 className={SECTION_HEADING}>{page.research.heading}</h2>
              <div className="max-w-[680px] space-y-4">
                {page.research.paragraphs.map((paragraph) => <p key={paragraph} className="text-[17px] leading-[1.75] text-ink-secondary">{paragraph}</p>)}
                <p className="text-[15px]">
                  Source:{" "}
                  <a href={page.research.source.href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>{page.research.source.label}</a>
                </p>
              </div>
            </div>
          </section>
        ) : null}

        <SafetyNote />

        <section className="bg-canvas py-16 md:py-24" aria-labelledby="couples-questions">
          <div className="container-v max-w-[900px]">
            <h2 id="couples-questions" className={`mb-7 ${SECTION_HEADING}`}>Common questions</h2>
            <div className="border-t border-black/15">
              {faqs.map((faq) => (
                <details key={faq.question} className="group border-b border-black/15">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-5 py-4 text-[17.5px] font-semibold leading-6 text-ink">
                    {faq.question}
                    <span className="text-[24px] font-normal text-teal transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="max-w-[760px] pb-6 text-[16.5px] leading-[1.75] text-ink-secondary">{faq.answer}</p>
                </details>
              ))}
            </div>
            <div className="mt-12 grid gap-10 sm:grid-cols-2">
              <LinkList heading="Read next" links={page.reading} />
              <LinkList heading="More for couples" links={[
                ...related.map((item) => ({ href: `/${item.slug}`, label: item.linkText })),
                { href: COUPLES_PARENT.path, label: "Relationship counselling in Ottawa" },
              ]} />
            </div>
          </div>
        </section>

        <EmbeddedConsultationForm
          heading={page.bookingHeading}
          intro={page.bookingIntro}
          privacyNote={page.bookingPrivacy}
          therapistSlug={onlyTherapist}
        />
      </main>
      <StickyBookingBar label="Book a free call" />
      <Footer />
    </>
  );
}

function LinkList({ heading, links }: { heading: string; links: Array<{ href: string; label: string }> }) {
  return (
    <div>
      <h3 className="text-[16px] font-semibold text-ink">{heading}</h3>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="flex min-h-12 items-center justify-between gap-3 border-b border-black/10 text-[15.5px] text-teal-dark no-underline hover:underline">
              {link.label}
              <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Helpline number from ontario.ca and canada.ca, checked December 2026. */
function SafetyNote() {
  return (
    <section className="bg-canvas pt-16 md:pt-20" aria-labelledby="safety-heading">
      <div className="container-v max-w-[900px]">
        <div className="border-s-2 border-gold ps-5">
          <h2 id="safety-heading" className="text-[18px] font-semibold text-ink">If you don&apos;t feel safe with your partner</h2>
          <p className="mt-2 text-[16px] leading-7 text-ink-secondary">
            Couples therapy usually isn&apos;t the right place to start if your partner hurts, threatens or controls you.
            Ask for an individual consultation instead. The Assaulted Women&apos;s Helpline is free, open day and night
            across Ontario, at{" "}
            <a href="tel:1-866-863-0511" className={`whitespace-nowrap ${TEXT_LINK}`}>1-866-863-0511</a>. Anyone can call{" "}
            <a href="tel:211" className={TEXT_LINK}>211</a> to find local support. If you&apos;re in immediate danger, call 911.
          </p>
        </div>
      </div>
    </section>
  );
}
