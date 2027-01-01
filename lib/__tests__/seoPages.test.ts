import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "@/app/sitemap";
import { LANGUAGE_PAGES, getLiveLanguagePages } from "@/lib/languagePages";
import { ADHD_ARTICLES, ADHD_ARTICLE_SLUGS } from "@/lib/adhdArticles";
import { COUPLES_PAGES, getLiveCouplesPages, therapistsForCouplesPage } from "@/lib/couplesPages";
import { SPECIALTIES, getIndexableSpecialties, getLiveSpecialties, therapistsForSpecialty } from "@/lib/specialties";
import {
  COUPLES_PRICE_TEXT,
  COUPLES_SESSIONS,
  seesCouples,
  CURRENT_THERAPIST_SESSION_PRICE,
  THERAPY_SESSION_PRICE_MAXIMUM,
  THERAPY_SESSION_PRICE_MINIMUM,
  formatTherapySession,
  getActiveTherapists,
  getTherapistsByLanguage,
  getVerifiedLanguages,
} from "@/lib/therapists";

const root = join(__dirname, "..", "..");
const urls = sitemap().map((entry) => entry.url);

describe("language pages", () => {
  it("are live, in the sitemap and backed by an accepting therapist", () => {
    for (const page of getLiveLanguagePages()) {
      expect(existsSync(join(root, "app", page.path, "page.tsx"))).toBe(true);
      expect(urls).toContain(`https://valisenmentalhealth.com${page.path}`);
      expect(getTherapistsByLanguage(page.language).length).toBeGreaterThan(0);
    }
  });

  it("leave the sitemap when nobody offers the language", () => {
    for (const page of LANGUAGE_PAGES) {
      const offered = getTherapistsByLanguage(page.language).length > 0;
      expect(urls.includes(`https://valisenmentalhealth.com${page.path}`)).toBe(offered);
    }
  });

  it("cover every non-English language on the roster", () => {
    const covered = LANGUAGE_PAGES.map((page) => page.language as string);
    for (const language of getVerifiedLanguages().filter((item) => item !== "English")) {
      expect(covered).toContain(language);
    }
  });
});

describe("fees come from one place", () => {
  it("keeps the published range equal to the roster's lowest and highest fee", () => {
    const fees = getActiveTherapists().map((therapist) => therapist.therapySessionPriceMaximum);
    expect(Math.min(...fees)).toBe(THERAPY_SESSION_PRICE_MINIMUM);
    expect(Math.max(...fees)).toBe(THERAPY_SESSION_PRICE_MAXIMUM);
  });

  it("shows the same fee in each therapist's card, details and search snippet", () => {
    for (const therapist of getActiveTherapists()) {
      const fee = formatTherapySession(therapist);
      expect(therapist.rate).toBe(fee);
      expect(therapist.seo.description).toContain(fee);
      expect(therapist.logistics.find((item) => item.label === "Session Fee")?.value).toBe(fee);
    }
  });

  it("states the clinic-confirmed couples fees", () => {
    expect(COUPLES_PRICE_TEXT).toBe("$225 for 50 minutes or $295 for 75 minutes");
    const couples = SPECIALTIES.find((item) => item.slug === "relationship-counselling-ottawa");
    expect(JSON.stringify(couples?.faqs)).toContain(COUPLES_PRICE_TEXT);
  });

  it("lists Dayong Quan at the standard fee", () => {
    const dayong = getActiveTherapists().find((therapist) => therapist.slug === "dayong-quan");
    expect(dayong?.therapySessionPriceMaximum).toBe(CURRENT_THERAPIST_SESSION_PRICE);
  });
});

describe("specialty pages", () => {
  it("each have a matched therapist and distinct search snippets", () => {
    for (const specialty of SPECIALTIES) {
      expect(therapistsForSpecialty(specialty).length).toBeGreaterThan(0);
      expect(specialty.title.length).toBeLessThanOrEqual(65);
      expect(specialty.metaDescription.length).toBeLessThanOrEqual(165);
    }
    expect(new Set(SPECIALTIES.map((item) => item.metaDescription)).size).toBe(SPECIALTIES.length);
  });

  it("excludes deferred specialty pages from sitemap and shared navigation while preserving 71 indexable URLs", () => {
    const deferred = SPECIALTIES.filter((item) => item.searchRelease === "deferred");
    expect(deferred).toHaveLength(8);
    expect(urls).toHaveLength(71);
    for (const item of deferred) {
      expect(urls).not.toContain(`https://valisenmentalhealth.com/${item.slug}`);
      const pageSource = readFileSync(join(root, "app", item.slug, "page.tsx"), "utf8");
      expect(pageSource).toContain("noindex");
    }
    expect(getIndexableSpecialties().length).toBe(getLiveSpecialties().length - deferred.length);
  });

  it("keeps subtitles outside the shared Hero h1", () => {
    const uiSource = readFileSync(join(root, "components/site/ui.tsx"), "utf8");
    const heroFn = /export function Hero[\s\S]*?\n\}/.exec(uiSource)?.[0] ?? "";
    expect(heroFn).not.toMatch(/<h1[^>]*>[^<]*\{title\}[^<]*HeadingSub/);
  });
});

describe("child, teen and ADHD pages", () => {
  it("are live, in the sitemap, and list only therapists who see that age group", () => {
    for (const slug of ["child-therapy-ottawa", "teen-therapy-ottawa", "adhd-therapy-ottawa"]) {
      const page = getLiveSpecialties().find((item) => item.slug === slug);
      expect(page).toBeDefined();
      expect(existsSync(join(root, "app", slug, "page.tsx"))).toBe(true);
      expect(urls).toContain(`https://valisenmentalhealth.com/${slug}`);
      if (page?.population) {
        for (const therapist of therapistsForSpecialty(page)) {
          expect(therapist.matching.populations).toContain(page.population);
        }
      }
    }
  });
});

describe("couples pages", () => {
  it("are live, in the sitemap, and list only therapists who see couples", () => {
    expect(getLiveCouplesPages()).toHaveLength(COUPLES_PAGES.length);
    for (const page of COUPLES_PAGES) {
      expect(existsSync(join(root, "app", page.slug, "page.tsx"))).toBe(true);
      expect(urls).toContain(`https://valisenmentalhealth.com/${page.slug}`);
      for (const therapist of therapistsForCouplesPage(page)) {
        expect(seesCouples(therapist)).toBe(true);
        if (page.language) expect(therapist.languages).toContain(page.language);
      }
    }
  });

  it("have distinct search snippets that fit, and links that exist", () => {
    for (const page of COUPLES_PAGES) {
      expect(page.title.length).toBeLessThanOrEqual(65);
      expect(page.metaDescription.length).toBeLessThanOrEqual(165);
      for (const link of page.reading) expect(urls).toContain(`https://valisenmentalhealth.com${link.href}`);
    }
    expect(new Set(COUPLES_PAGES.map((page) => page.title)).size).toBe(COUPLES_PAGES.length);
  });

  it("state the clinic-confirmed fee and keep the shared consent wording", () => {
    const online = COUPLES_PAGES.find((page) => page.slug === "online-couples-therapy-ontario");
    expect(online?.metaDescription).toContain(`$${COUPLES_SESSIONS[0].price} for ${COUPLES_SESSIONS[0].minutes} minutes`);
    const consent = (file: string) => /const CONSENT_TEXT =\s*"([^"]+)";\s*const CONSENT_VERSION = "([^"]+)"/.exec(readFileSync(join(root, file), "utf8"))!.slice(1);
    expect(consent("components/EmbeddedConsultationForm.tsx")).toEqual(consent("app/consultation/page.tsx"));
  });
});

describe("ADHD articles", () => {
  const paths = ADHD_ARTICLE_SLUGS.map((slug) => `/faq/${slug}`);
  it("are in the sitemap and the FAQ hub, and linked from the ADHD page", () => {
    const hub = readFileSync(join(root, "app/faq/page.tsx"), "utf8");
    const guides = getLiveSpecialties().find((item) => item.slug === "adhd-therapy-ottawa")?.guides?.items.map((item) => item.href);
    for (const slug of ADHD_ARTICLE_SLUGS) {
      expect(urls).toContain(`https://valisenmentalhealth.com/faq/${slug}`);
      expect(hub).toContain(`slug: "${slug}"`);
    }
    expect(guides?.slice().sort()).toEqual(paths.slice().sort());
  });

  it("have snippets that fit, links that exist, sources, and no review claim without a reviewer", () => {
    for (const article of Object.values(ADHD_ARTICLES)) {
      expect(article.metaTitle.length).toBeLessThanOrEqual(65);
      expect(article.metaDescription.length).toBeLessThanOrEqual(165);
      expect(article.sources?.length).toBeGreaterThan(0);
      expect(article.clinicalReview).toBeUndefined();
      for (const link of article.sections.flatMap((section) => section.internalLinks ?? [])) {
        expect(urls, link.href).toContain(`https://valisenmentalhealth.com${link.href}`);
      }
      for (const slug of article.relatedSlugs) expect(urls, slug).toContain(`https://valisenmentalhealth.com/faq/${slug}`);
    }
  });
});

describe("article dates", () => {
  const source = readFileSync(join(process.cwd(), "app/faq/[slug]/page.tsx"), "utf8");
  it("never claims an update from before the articles were published", () => {
    const published = /const PUBLISHED_DATE = "([\d-]+)"/.exec(source)![1];
    const updated = [...source.matchAll(/updatedDate: "([\d-]+)"/g)].map((match) => match[1]);
    expect(updated).toHaveLength(26);
    for (const date of updated) expect(date >= published).toBe(true);
  });
});
