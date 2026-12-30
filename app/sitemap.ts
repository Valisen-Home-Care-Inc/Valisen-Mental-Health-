import type { MetadataRoute } from "next";
import { ADHD_ARTICLE_SLUGS } from "@/lib/adhdArticles";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { getLiveSpecialties } from "@/lib/specialties";
import { getActiveTherapists } from "@/lib/therapists";

import { SITE_URL as BASE_URL } from "@/lib/siteConfig";

/**
 * Last substantive content update. A fixed date is a more trustworthy lastmod
 * signal than the request time, which changed on every crawl.
 */
const CONTENT_UPDATED = new Date("2026-12-05T00:00:00Z");
/** Pages whose content changed in the December 20, 2026 SEO update. */
const SEO_UPDATE = new Date("2026-12-20T00:00:00Z");
/** Couples and ADHD pages and articles, first published together. */
const COUPLES_LAUNCH = new Date("2026-12-25T00:00:00Z");
/** Later single-page updates. */
const LATER_UPDATES: Record<string, Date> = {
  "/relationship-counselling-ottawa": COUPLES_LAUNCH,
  "/mandarin-speaking-therapists-ontario": COUPLES_LAUNCH,
  "/services": COUPLES_LAUNCH,
  "/faq": COUPLES_LAUNCH,
  "/faq/same-fight-over-and-over": COUPLES_LAUNCH,
  "/faq/partner-wont-go-to-couples-therapy": COUPLES_LAUNCH,
  "/faq/after-discovering-an-affair": COUPLES_LAUNCH,
  "/faq/couples-therapy-cost-ontario": COUPLES_LAUNCH,
  "/adhd-therapy-ottawa": COUPLES_LAUNCH,
  ...Object.fromEntries(ADHD_ARTICLE_SLUGS.map((slug) => [`/faq/${slug}`, COUPLES_LAUNCH])),
  ...Object.fromEntries(getLiveCouplesPages().map(({ slug }) => [`/${slug}`, COUPLES_LAUNCH])),
  "/insurance": new Date("2026-12-23T00:00:00Z"),
  // Condition pages first published together.
  "/ocd-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
  "/panic-attack-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
  "/social-anxiety-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
  "/perfectionism-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
  "/addiction-counselling-ontario": new Date("2026-12-30T00:00:00Z"),
  "/immigrant-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
  "/muslim-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
  "/anger-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
  "/lgbtq-therapy-ontario": new Date("2026-12-30T00:00:00Z"),
};
const UPDATED_IN_SEO_UPDATE = new Set([
  "/",
  "/services",
  "/therapists",
  "/faq",
  "/faq/therapy-cost-ottawa",
  "/faq/rp-vs-rsw",
  "/faq/which-plans-cover-rps",
  "/faq/does-insurance-cover-therapy",
  "/faq/tax-deductible-therapy",
  "/faq/how-to-book",
  "/faq/languages-offered",
  "/faq/therapist-credentials",
  "/faq/how-to-find-therapist",
  "/faq/what-is-valisen",
  "/faq/am-i-depressed",
  "/faq/do-i-have-anxiety",
  "/faq/stress-vs-anxiety",
  "/faq/am-i-burnt-out",
  "/faq/trauma-signs",
  "/faq/is-my-grief-normal",
  "/faq/does-my-child-need-therapy",
  "/faq/therapy-approaches",
  "/faq/dont-know-what-i-need",
  "/about",
  "/consultation",
  "/terms",
]);
/** Articles untouched since they were first published. */
const FIRST_PUBLISHED: Record<string, Date> = {
  "/faq/first-therapy-session": new Date("2026-06-03T00:00:00Z"),
  "/faq/how-often-therapy": new Date("2026-06-03T00:00:00Z"),
  "/faq/how-long-therapy": new Date("2026-06-03T00:00:00Z"),
  "/resources/five-signs-of-perfectionism": new Date("2026-08-03T00:00:00Z"),
};

const FAQ_SLUGS = [
  // Understanding your symptoms
  "am-i-depressed",
  "do-i-have-anxiety",
  "stress-vs-anxiety",
  "am-i-burnt-out",
  "trauma-signs",
  "is-my-grief-normal",
  "does-my-child-need-therapy",
  // ADHD and focus
  ...ADHD_ARTICLE_SLUGS,
  // Relationships
  "same-fight-over-and-over",
  "partner-wont-go-to-couples-therapy",
  "after-discovering-an-affair",
  "couples-therapy-cost-ontario",
  // Finding a therapist
  "how-to-find-therapist",
  "rp-vs-rsw",
  "first-therapy-session",
  "therapy-approaches",
  // Cost & insurance
  "therapy-cost-ottawa",
  "does-insurance-cover-therapy",
  "which-plans-cover-rps",
  "tax-deductible-therapy",
  // About sessions
  "how-often-therapy",
  "how-long-therapy",
  "dont-know-what-i-need",
  // About Valisen
  "what-is-valisen",
  "how-to-book",
  "languages-offered",
  "therapist-credentials",
];

type Entry = [path: string, changeFrequency: "weekly" | "monthly" | "yearly", priority: number];

const STATIC_PAGES: Entry[] = [
  ["/", "weekly", 1.0],
  ["/services", "monthly", 0.9],
  ["/therapists", "monthly", 0.9],
  ["/ohip-psychotherapy", "monthly", 0.85],
  ["/referrals", "monthly", 0.85],
  ["/insurance", "monthly", 0.85],
  ["/consultation", "monthly", 0.8],
  ["/about", "monthly", 0.8],
  ["/contact", "monthly", 0.8],
  ["/faq", "monthly", 0.8],
  ["/resources", "monthly", 0.75],
  ["/resources/five-signs-of-perfectionism", "yearly", 0.7],
  ["/donate", "monthly", 0.6],
  ["/privacy-policy", "yearly", 0.3],
  ["/terms", "yearly", 0.3],
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entry = ([path, changeFrequency, priority]: Entry) => ({
    url: path === "/" ? BASE_URL : `${BASE_URL}${path}`,
    lastModified:
      LATER_UPDATES[path] ??
      FIRST_PUBLISHED[path] ??
      (UPDATED_IN_SEO_UPDATE.has(path) ||
      path.startsWith("/therapists/") ||
      path.endsWith("-ottawa") ||
      path.endsWith("-therapists-ontario")
        ? SEO_UPDATE
        : CONTENT_UPDATED),
    changeFrequency,
    priority,
  });

  return [
    ...STATIC_PAGES.map(entry),
    ...getLiveLanguagePages().map((page) => entry([page.path, "monthly", 0.9])),
    ...getLiveSpecialties().map(({ slug }) => entry([`/${slug}`, "monthly", 0.9])),
    ...getLiveCouplesPages().map(({ slug }) => entry([`/${slug}`, "monthly", 0.9])),
    ...FAQ_SLUGS.map((slug) => entry([`/faq/${slug}`, "monthly", 0.7])),
    ...getActiveTherapists().map((therapist) =>
      entry([`/therapists/${therapist.slug}`, "monthly", 0.8]),
    ),
  ];
}
