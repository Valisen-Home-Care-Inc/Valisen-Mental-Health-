import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { QUIZ, quizMatch, quizPath } from "@/components/site/quizLogic";
import { COST_INSURERS, COST_QUESTIONS, costPath, costResult } from "@/components/site/costLogic";
import { TOPICS } from "@/components/site/topics";
import { siteProfile } from "@/components/site/team";
import { isInsurerOption } from "@/lib/consultation";
import { INSURERS } from "@/lib/insuranceProviders";
import { SPECIALTIES, therapistsForSpecialty } from "@/lib/specialties";
import { getActiveTherapists, getTherapistBySlug } from "@/lib/therapists";

/** Every way through a set of questions. */
function walk(path: (answers: number[]) => string[], count: (step: string) => number, answers: number[] = []): number[][] {
  const steps = path(answers);
  if (answers.length >= steps.length) return [answers];
  return Array.from({ length: count(steps[answers.length]) }, (_, index) => walk(path, count, [...answers, index])).flat();
}

describe("one-minute quiz", () => {
  const all = walk(quizPath, (step) => QUIZ[step as keyof typeof QUIZ].options.length);

  it("suggests a real, bookable therapist on every path", () => {
    expect(all.length).toBeGreaterThan(150);
    for (const answers of all) {
      const match = quizMatch(answers)!;
      const therapist = getTherapistBySlug(match.slug)!;
      expect(therapist.acceptingNewClients).toBe(true);
      expect(match.bookHref).toContain(`therapist=${match.slug}`);
    }
  });

  it("only sends children, couples and other languages to people who take them, or says otherwise", () => {
    for (const answers of all) {
      const who = QUIZ.who.options[answers[0]].value;
      const match = quizMatch(answers)!;
      const therapist = getTherapistBySlug(match.slug)!;
      if (who === "child") {
        expect(therapist.matching.populations).toContain("children-6-plus");
        continue;
      }
      if (who === "couple") expect(therapist.matching.populations).toContain("couples");
      const language = QUIZ.lang.options[answers[2]].value;
      if (!therapist.languages.includes(language)) expect(match.note).toContain(language);
      const wants = QUIZ.pref.options[answers[3]].value;
      if (!match.note && wants !== "any") expect(therapist.matching.gender).toBe(wants);
    }
  });
});

describe("what will you pay", () => {
  it("gives a sensible number on every path", () => {
    for (const answers of walk(costPath, (step) => COST_QUESTIONS[step as keyof typeof COST_QUESTIONS].options.length)) {
      const amount = Number(costResult(answers).amount.slice(1));
      expect(amount).toBeGreaterThanOrEqual(0);
      expect(amount).toBeLessThanOrEqual(225);
    }
    expect(costResult([0, 1, 0]).amount).toBe("$38");
    expect(costResult([4, 1]).amount).toBe("$45");
  });

  it("only says we bill insurers that are switched on, and hands the form a name it accepts", () => {
    for (const item of COST_INSURERS) {
      if (item.insurer) expect(isInsurerOption(item.insurer), item.label).toBe(true);
      if (item.kind === "bill") expect(INSURERS.find((insurer) => insurer.displayName === item.insurer)?.status).toBe("active");
    }
  });
});

describe("topic pages", () => {
  it("have copy and at least one therapist each, with Ryann and Rachel on ADHD", () => {
    expect(TOPICS.map((topic) => topic.slug).sort()).toEqual(SPECIALTIES.map((page) => page.slug).sort());
    for (const page of SPECIALTIES) expect(therapistsForSpecialty(page).length, page.slug).toBeGreaterThan(0);
    const adhd = therapistsForSpecialty(SPECIALTIES.find((page) => page.slug === "adhd-therapy-ottawa")!).map((therapist) => therapist.slug);
    expect(adhd).toEqual(expect.arrayContaining(["ryann-simpson", "rachel-chen"]));
  });

  it("have a written profile for everyone on the team", () => {
    for (const therapist of getActiveTherapists()) expect(siteProfile(therapist).about.length, therapist.slug).toBeGreaterThan(1);
  });
});

describe("private answers", () => {
  it("never reach analytics from the quiz, cost check or insurer list", () => {
    for (const file of ["components/site/Quiz.tsx", "components/site/CostCheck.tsx", "components/InsurerFinder.tsx"]) {
      const source = readFileSync(file, "utf8");
      expect(source, file).toContain("usePrivateChoices");
      expect(source, file).not.toMatch(/trackFunnelEvent|dataLayer|gtag|fetch\(/);
    }
  });
});
