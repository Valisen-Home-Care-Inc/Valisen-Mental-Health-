import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import TrackedLink from "@/components/TrackedLink";
import { MATCHING_FORM_URL, getConsultationRequestUrl } from "@/lib/intake";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

export const SECTION_HEADING =
  "font-serif text-[30px] font-medium leading-[1.12] tracking-[-0.8px] text-ink md:text-[42px]";
export const BODY_TEXT = "text-[16px] leading-[1.75] text-ink-secondary";
export const TEXT_LINK =
  "font-semibold text-teal-dark underline underline-offset-2 hover:text-teal";

/** Opening section shared by the Arabic, Mandarin and French pages. */
export function LanguageHero({
  title,
  native,
  lead,
  bookLabel,
  callLabel,
  aside,
  therapistSlug,
}: {
  title: ReactNode;
  native?: { text: string; lang: string; dir?: "rtl" };
  lead: ReactNode;
  bookLabel: string;
  callLabel: string;
  aside?: ReactNode;
  therapistSlug?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-[#F4F0E8] py-14 md:py-24">
      <div
        aria-hidden="true"
        className="absolute -right-56 -top-56 h-[600px] w-[600px] rounded-full bg-teal/10 blur-3xl"
      />
      <div className="container-v relative">
        <div className="max-w-[820px]">
          <h1 className="font-serif text-[40px] font-medium leading-[1.05] tracking-[-1.3px] text-ink md:text-[60px]">
            {title}
          </h1>
          {native ? (
            <p
              lang={native.lang}
              dir={native.dir}
              className={`mt-5 text-[22px] font-medium leading-[1.5] text-teal-dark md:text-[26px] ${native.dir === "rtl" ? "text-left" : ""}`}
            >
              {native.text}
            </p>
          ) : null}
          <div className="mt-5 max-w-[660px] text-[17px] leading-[1.75] text-ink-secondary">{lead}</div>
          <LanguageActions bookLabel={bookLabel} callLabel={callLabel} therapistSlug={therapistSlug} className="mt-8" />
          {aside ? <div className="mt-5 max-w-[660px] text-[14px] leading-6 text-ink-secondary">{aside}</div> : null}
        </div>
      </div>
    </section>
  );
}

export function LanguageActions({
  bookLabel,
  callLabel,
  className = "",
  dark = false,
  therapistSlug,
}: {
  bookLabel: string;
  callLabel: string;
  className?: string;
  dark?: boolean;
  /** Set when only one therapist offers the language, so the request names them. */
  therapistSlug?: string;
}) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
      <TrackedLink
        href={therapistSlug ? getConsultationRequestUrl(therapistSlug, "website") : MATCHING_FORM_URL}
        event="consultation_request_clicked"
        page="sitewide"
        placement="hero_primary"
        className={dark ? "btn min-h-[52px] justify-center bg-white px-7 text-center !font-semibold text-[#123F40]" : "btn-primary min-h-[52px] justify-center px-7 text-center"}
      >
        {bookLabel}
        <ArrowRight size={16} className="ms-2 shrink-0 rtl:rotate-180" aria-hidden="true" />
      </TrackedLink>
      <a
        href={CLINIC_CONTACT.phoneHref}
        className={dark ? "btn min-h-[52px] justify-center whitespace-nowrap border border-white/40 px-7 text-white" : "btn-outline min-h-[52px] justify-center whitespace-nowrap bg-white/50 px-7"}
      >
        {callLabel}
      </a>
    </div>
  );
}

export function QuestionList({ faqs }: { faqs: Array<{ question: string; answer: string }> }) {
  return (
    <dl className="divide-y divide-hairline border-y border-hairline">
      {faqs.map((faq) => (
        <div key={faq.question} className="grid gap-2 py-6 md:grid-cols-[0.8fr_1.2fr] md:gap-10">
          <dt className="text-[17px] font-semibold leading-7 text-ink">{faq.question}</dt>
          <dd className="text-[16px] leading-[1.75] text-ink-secondary">{faq.answer}</dd>
        </div>
      ))}
    </dl>
  );
}

export function faqSchema(faqs: Array<{ question: string; answer: string }>, inLanguage: string) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage,
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}
