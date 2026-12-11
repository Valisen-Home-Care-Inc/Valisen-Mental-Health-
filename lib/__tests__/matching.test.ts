import { describe, expect, it } from "vitest";
import { QUESTIONS, scoreQuiz, type Answers, type Dimension } from "@/lib/quiz";
import {
  MATCHING_TIE_BREAK_ORDER,
  MIN_MATCH_SCORE,
  extractPreferences,
  isValidJaneBookingUrl,
  matchTherapist,
  type MatchPreferences,
} from "@/lib/matching";
import { getTherapistBookingConfig } from "@/lib/therapistBooking";
import { hasConsultationSchedule } from "@/lib/consultationSchedules";
import { therapists, type Therapist } from "@/lib/therapists";

const scoredIds = QUESTIONS.filter((q) => q.kind === "scored").map((q) => q.id);

function calmAnswers(): Answers {
  const answers: Answers = {};
  for (const id of scoredIds) answers[id] = 0;
  return answers;
}

function answersWithDimension(dimension: Dimension): Answers {
  const answers = calmAnswers();
  for (const question of QUESTIONS) {
    if (question.kind === "scored" && question.dimensions.includes(dimension)) answers[question.id] = 3;
  }
  return answers;
}

const NO_PREFS: MatchPreferences = {
  concerns: [],
  genderPreference: "no-preference",
};

/** Clone a real, centrally configured therapist for eligibility-filter tests. */
function configuredTherapist(
  slug: string,
  overrides: Partial<Therapist> = {},
): Therapist {
  const base = therapists.find((therapist) => therapist.slug === slug);
  if (!base) throw new Error(`Missing test therapist: ${slug}`);
  return { ...base, ...overrides };
}

describe("extractPreferences", () => {
  it("returns safe defaults for missing answers", () => {
    expect(extractPreferences({})).toEqual({
      concerns: [],
      genderPreference: "no-preference",
    });
  });

  it("drops unknown concern values and de-duplicates", () => {
    const prefs = extractPreferences({
      concerns: ["anxiety", "made-up-tag", "anxiety"],
      gender_preference: "robot",
    });
    expect(prefs.concerns).toEqual(["anxiety"]);
    expect(prefs.genderPreference).toBe("no-preference");
  });

  it("reads selected concerns and an older 'with my partner' answer as concern tags", () => {
    expect(extractPreferences({ concerns: ["anxiety", "grief"], support_type: "couples" })).toEqual({
      concerns: ["anxiety", "grief", "couples-therapy"],
      genderPreference: "no-preference",
    });
  });

  it("turns 'how would you like to feel' goals into quoted, de-duplicated concern goals", () => {
    expect(extractPreferences({ concerns: ["anxiety"], feel_different: ["worry-less", "closer-to-people"] })).toEqual({
      concerns: ["anxiety"],
      goals: [{ concern: "relationship-challenges", label: "Closer to the people I care about" }],
      genderPreference: "no-preference",
    });
    expect("goals" in extractPreferences({ feel_different: ["more-in-control"] })).toBe(false);
    expect("goals" in extractPreferences({ feel_different: ["not-sure"] })).toBe(false);
  });

  it("explains concern and goal matches in the visitor's own words", () => {
    const outcome = scoreQuiz(calmAnswers());
    const prefs = extractPreferences({ concerns: ["grief"], feel_different: ["worry-less"] });
    const match = matchTherapist(outcome, prefs);
    expect(match.status).toBe("match");
    if (match.status === "match") {
      const first = match.therapistSlug.split("-")[0].replace(/^./, (letter) => letter.toUpperCase());
      expect(match.reasons.map((reason) => reason.detail)).toEqual(expect.arrayContaining([
        `You chose “Grief or loss”, and ${first} lists grief or loss among their areas of support.`,
        `You'd like to feel “calmer, with less worry”, and ${first} lists anxiety among their areas of support.`,
      ]));
    }
  });

  it("only treats a supported non-English language as a preference", () => {
    expect(extractPreferences({ language: "arabic" }).language).toBe("arabic");
    expect("language" in extractPreferences({ language: "english" })).toBe(false);
    expect("language" in extractPreferences({ language: "no-preference" })).toBe(false);
    expect("language" in extractPreferences({ language: "klingon" })).toBe(false);
  });

  it("matches a language request to a therapist who offers it, with a factual reason", () => {
    const outcome = scoreQuiz(answersWithDimension("worry"));
    const arabic = matchTherapist(outcome, { ...NO_PREFS, concerns: ["anxiety"], language: "arabic" });
    expect(arabic).toMatchObject({ status: "match", therapistSlug: "meryem-ibrahim" });
    if (arabic.status === "match") {
      expect(arabic.reasons[0]).toEqual({
        chip: "Speaks Arabic",
        detail: "You prefer therapy in Arabic, and Meryem offers sessions in Arabic.",
      });
    }
    const mandarin = matchTherapist(outcome, { ...NO_PREFS, concerns: ["anxiety"], language: "mandarin" });
    expect(mandarin).toMatchObject({ status: "match", therapistSlug: "dayong-quan" });
    const french = matchTherapist(outcome, { ...NO_PREFS, concerns: ["anxiety"], language: "french" });
    // No current clinician offers French; a French request must not claim a language match.
    expect(JSON.stringify(french)).not.toContain("French");
  });

  it("ignores a leftover eligibility answer (question was removed)", () => {
    // A stale/tampered client cannot reintroduce the age/jurisdiction gate.
    const prefs = extractPreferences({ eligibility: "under-18", concerns: ["anxiety"] });
    expect(prefs).toEqual({
      concerns: ["anxiety"],
      genderPreference: "no-preference",
    });
    expect("eligibility" in prefs).toBe(false);
  });
});

describe("matchTherapist — real roster", () => {
  it("suggests a therapist for a clear anxiety picture", () => {
    const outcome = scoreQuiz(answersWithDimension("worry"));
    const result = matchTherapist(outcome, { ...NO_PREFS, concerns: ["anxiety"] });
    expect(result.status).toBe("match");
    if (result.status === "match") {
      expect(result.reasons.length).toBeGreaterThan(0);
      // Only factual reasons: each references the visitor's actual inputs.
      for (const reason of result.reasons) {
        expect(reason.detail.length).toBeGreaterThan(10);
      }
    }
  });

  it("breaks ties by the explicit stable order, independent of display roster order", () => {
    expect(MATCHING_TIE_BREAK_ORDER).toEqual([
      "ryann-simpson",
      "meryem-ibrahim",
      "tim-kahtava",
      "dayong-quan",
    ]);

    // Relationship-dominant + couples concern gives several therapists the
    // same score. Reversing the injected roster must not change the winner.
    const outcome = scoreQuiz(answersWithDimension("relationships"));
    const prefs = { ...NO_PREFS, concerns: ["couples-therapy" as const] };
    const forward = matchTherapist(outcome, prefs, [...therapists]);
    const reversed = matchTherapist(outcome, prefs, [...therapists].reverse());

    expect(forward).toMatchObject({ status: "match", therapistSlug: "ryann-simpson" });
    expect(reversed).toMatchObject({ status: "match", therapistSlug: "ryann-simpson" });
  });

  it("is deterministic across repeated runs", () => {
    const outcome = scoreQuiz(answersWithDimension("stress"));
    const prefs = { ...NO_PREFS, concerns: ["stress-burnout" as const] };
    const first = matchTherapist(outcome, prefs);
    for (let i = 0; i < 5; i++) {
      expect(matchTherapist(outcome, prefs)).toEqual(first);
    }
  });

  it("honours a therapist-gender preference (woman → Ryann)", () => {
    const outcome = scoreQuiz(answersWithDimension("worry"));
    const result = matchTherapist(outcome, { ...NO_PREFS, genderPreference: "woman" });
    expect(result).toMatchObject({ status: "match", therapistSlug: "ryann-simpson" });
    if (result.status === "match") {
      expect(result.reasons.some((r) => r.detail.includes("preferred to work with a woman"))).toBe(
        true,
      );
    }
  });

  it("always recommends the strongest eligible therapist even without a separating signal", () => {
    const outcome = scoreQuiz(calmAnswers()); // mild, nothing selected
    const result = matchTherapist(outcome, NO_PREFS);
    expect(result).toMatchObject({
      status: "match",
      therapistSlug: MATCHING_TIE_BREAK_ORDER[0],
    });
    if (result.status === "match") {
      expect(result.reasons).toEqual([
        expect.objectContaining({
          chip: "A place to start",
        }),
      ]);
    }
  });

  it("a single selected concern is enough signal to reach the threshold", () => {
    const outcome = scoreQuiz(calmAnswers());
    const result = matchTherapist(outcome, { ...NO_PREFS, concerns: ["adhd"] });
    expect(result).toMatchObject({ status: "match", therapistSlug: "ryann-simpson" });
    if (result.status === "match") {
      // Factual-only reasons: nothing about dimensions that weren't present.
      expect(result.reasons).toHaveLength(1);
      expect(result.reasons[0].chip).toBe("ADHD");
    }
  });

  it.each([
    {
      therapistSlug: "dayong-quan",
      concerns: ["cultural-adjustment", "addiction"],
      expectedUrl: "https://valisenmentalhealth.janeapp.com/#/staff_member/7",
    },
    {
      therapistSlug: "meryem-ibrahim",
      concerns: ["grief"],
      expectedUrl: "https://valisenmentalhealth.janeapp.com/#/staff_member/9",
    },
    {
      therapistSlug: "tim-kahtava",
      concerns: ["grief", "couples-therapy"],
      expectedUrl: "https://valisenmentalhealth.janeapp.com/#/staff_member/5",
    },
    {
      therapistSlug: "ryann-simpson",
      concerns: ["adhd"],
      expectedUrl: "https://valisenmentalhealth.janeapp.com/#/staff_member/8",
    },
  ] as const)(
    "can match $therapistSlug and maps it to its exact centralized booking destination",
    ({ therapistSlug, concerns, expectedUrl }) => {
      const outcome = scoreQuiz(calmAnswers());
      const result = matchTherapist(outcome, {
        ...NO_PREFS,
        concerns: [...concerns],
      });

      expect(result).toMatchObject({ status: "match", therapistSlug });
      expect(getTherapistBookingConfig(therapistSlug)?.consultationBookingUrl).toBe(
        expectedUrl,
      );
    },
  );

});

describe("matchTherapist — hard eligibility filters (synthetic roster)", () => {
  const outcome = scoreQuiz(answersWithDimension("worry"));

  it("excludes therapists marked coming soon", () => {
    const roster = [configuredTherapist("tim-kahtava", { comingSoon: true })];
    expect(matchTherapist(outcome, NO_PREFS, roster)).toEqual({
      status: "no-clear-match",
      reason: "no-eligible-therapist",
    });
  });

  it("excludes therapists not accepting new clients", () => {
    const roster = [
      configuredTherapist("tim-kahtava", { acceptingNewClients: false }),
    ];
    expect(matchTherapist(outcome, NO_PREFS, roster)).toEqual({
      status: "no-clear-match",
      reason: "no-eligible-therapist",
    });
  });

  it("excludes therapists without a verified centralized booking configuration", () => {
    const roster = [
      configuredTherapist("tim-kahtava", {
        slug: "synthetic-without-booking-config",
      }),
    ];
    expect(matchTherapist(outcome, NO_PREFS, roster)).toEqual({
      status: "no-clear-match",
      reason: "no-eligible-therapist",
    });
  });

  it("rejects booking URLs pointing at other domains", () => {
    expect(isValidJaneBookingUrl("https://evil.example.com/#/staff_member/5")).toBe(false);
    expect(
      isValidJaneBookingUrl(
        "https://valisenmentalhealth.janeapp.com.evil.example/#/staff_member/5",
      ),
    ).toBe(false);
    expect(
      isValidJaneBookingUrl(
        "https://valisenmentalhealth.janeapp.com@evil.example/#/staff_member/5",
      ),
    ).toBe(false);
    expect(
      isValidJaneBookingUrl("http://valisenmentalhealth.janeapp.com/#/staff_member/5"),
    ).toBe(false);
    expect(isValidJaneBookingUrl("https://valisenmentalhealth.janeapp.com/#/staff_member/5")).toBe(
      true,
    );
    expect(isValidJaneBookingUrl(undefined)).toBe(false);
  });

  it("falls back to eligible colleagues when the strongest match is unavailable", () => {
    const strongest = configuredTherapist("tim-kahtava", {
      acceptingNewClients: false,
      matching: {
        gender: "man",
        concernTags: ["anxiety"],
        dimensions: ["worry", "mood", "stress", "relationships"],
        populations: ["adults-18-plus"],
        lastVerifiedAt: "2026-07-16",
      },
    });
    const available = configuredTherapist("ryann-simpson");
    const result = matchTherapist(outcome, NO_PREFS, [strongest, available]);
    expect(result).toMatchObject({ status: "match", therapistSlug: "ryann-simpson" });
  });

  it("uses a zero threshold so every eligible quiz result gets a recommendation", () => {
    expect(MIN_MATCH_SCORE).toBe(0);
  });
});

describe("directory-only therapists", () => {
  it("keeps a listed therapist out of the quiz until her consultation hours are added", () => {
    const outcome = scoreQuiz(answersWithDimension("worry"));
    expect(hasConsultationSchedule("salima-chehardine")).toBe(false);
    for (const language of ["french", "arabic"] as const) {
      const result = matchTherapist(outcome, { ...NO_PREFS, concerns: ["anxiety"], language });
      expect(result.status === "match" && result.therapistSlug).not.toBe("salima-chehardine");
      expect(result.status === "match" && result.runnersUp).not.toContain("salima-chehardine");
    }
  });
});
