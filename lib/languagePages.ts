import { getTherapistsByLanguage, type Therapist } from "@/lib/therapists";

/**
 * Dedicated pages for therapy in a language other than English.
 *
 * A page is only live while at least one accepting therapist offers that
 * language in lib/therapists.ts. If the last one leaves (or is marked
 * comingSoon), the page returns a 404 and drops out of the sitemap, footer
 * and internal links on the next deploy, so the site never advertises a
 * language it can't offer.
 */
export type LanguagePage = {
  language: "Arabic" | "Mandarin" | "French";
  path: string;
  /** English link label used in navigation. */
  label: string;
  /** The language's own name, shown beside the English label. */
  nativeName: string;
  htmlLang: string;
};

export const LANGUAGE_PAGES: readonly LanguagePage[] = [
  {
    language: "Arabic",
    path: "/arabic-speaking-therapists-ontario",
    label: "Therapy in Arabic",
    nativeName: "العربية",
    htmlLang: "ar",
  },
  {
    language: "Mandarin",
    path: "/mandarin-speaking-therapists-ontario",
    label: "Therapy in Mandarin",
    nativeName: "普通话",
    htmlLang: "zh-Hans",
  },
  {
    language: "French",
    path: "/french-speaking-therapists-ontario",
    label: "Therapy in French",
    nativeName: "Français",
    htmlLang: "fr-CA",
  },
];

export function getLiveLanguagePages(): LanguagePage[] {
  return LANGUAGE_PAGES.filter(
    (page) => getTherapistsByLanguage(page.language).length > 0,
  );
}

export function getLanguagePagesFor(therapist: Therapist): LanguagePage[] {
  return getLiveLanguagePages().filter((page) =>
    therapist.languages.includes(page.language),
  );
}
