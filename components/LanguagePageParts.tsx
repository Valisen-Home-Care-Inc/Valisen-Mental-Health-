import type { ReactNode } from "react";
import { BookPill } from "@/components/site/ui";
import { MATCHING_FORM_URL, getConsultationRequestUrl } from "@/lib/intake";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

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
    <section className="vs-acc">
      <div className="vs-sec hero">
        <h1 className="vs-h1 sm">{title}</h1>
        {native ? <p lang={native.lang} dir={native.dir} className="vs-h3" style={{ lineHeight: 1.4, letterSpacing: 0, textAlign: "left" }}>{native.text}</p> : null}
        <div className="vs-lead">{lead}</div>
        <LanguageActions bookLabel={bookLabel} callLabel={callLabel} therapistSlug={therapistSlug} />
        {aside ? <div style={{ fontSize: 20, fontWeight: 600 }}>{aside}</div> : null}
      </div>
    </section>
  );
}

export function LanguageActions({ bookLabel, callLabel, therapistSlug, look = "ink" }: { bookLabel: string; callLabel: string; look?: "ink" | "acc" | "navy"; /** Set when only one therapist offers the language, so the request names them. */ therapistSlug?: string }) {
  return (
    <div className="vs-act">
      <BookPill href={therapistSlug ? getConsultationRequestUrl(therapistSlug, "website") : MATCHING_FORM_URL} look={look} placement="hero_primary" therapistId={therapistSlug}>{bookLabel}</BookPill>
      <a href={CLINIC_CONTACT.phoneHref} className="vs-pill line">{callLabel}</a>
    </div>
  );
}

/** Two columns: a big heading, then the words. */
export function Say({ heading, children, light = false, id }: { heading: string; children: ReactNode; light?: boolean; id?: string }) {
  return (
    <section className={light ? "vs-light" : undefined} id={id}>
      <div className="vs-sec vs-duo">
        <h2 className="vs-h2">{heading}</h2>
        <div className="vs-stack s vs-words">{children}</div>
      </div>
    </section>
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
