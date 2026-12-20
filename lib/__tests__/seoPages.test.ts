import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "@/app/sitemap";
import { LANGUAGE_PAGES, getLiveLanguagePages } from "@/lib/languagePages";
import { SPECIALTIES, getLiveSpecialties, therapistsForSpecialty } from "@/lib/specialties";
import {
  COUPLES_PRICE_TEXT,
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

describe("article dates", () => {
  const source = readFileSync(join(process.cwd(), "app/faq/[slug]/page.tsx"), "utf8");
  it("never claims an update from before the articles were published", () => {
    const published = /const PUBLISHED_DATE = "([\d-]+)"/.exec(source)![1];
    const updated = [...source.matchAll(/updatedDate: "([\d-]+)"/g)].map((match) => match[1]);
    expect(updated).toHaveLength(22);
    for (const date of updated) expect(date >= published).toBe(true);
  });
});
