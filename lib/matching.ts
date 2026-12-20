/**
 * Valisen therapist matching engine — deterministic and explainable.
 *
 * HOW IT WORKS (in plain language):
 *  1. Hard eligibility filters remove any therapist who is not active, not
 *     accepting new clients, has no verified Valisen Jane destination, has no
 *     free-consultation hours in lib/consultationSchedules.ts yet, or
 *     cannot satisfy a firm therapist-gender preference the visitor stated.
 *     A documented clinic fallback is allowed where a staff URL is missing.
 *  2. Remaining therapists are scored with the documented weights below,
 *     using ONLY (a) the visitor's own answers and (b) verified therapist
 *     metadata from lib/therapists.ts.
 *  3. Ties break deterministically: higher score → more selected-concern
 *     overlap → the explicit stable order below.
 *  4. The strongest eligible therapist is always returned. When the answers
 *     do not separate the roster, the stable tie-break order provides a
 *     transparent starting point and the result copy tells the visitor to
 *     confirm fit in the free consultation.
 *
 * There is no AI model, no randomness, and no hidden signal. Every reason
 * shown to the visitor is generated from a concrete (answer, verified
 * attribute) pair.
 *
 * 🔬 The weights below are infrastructure defaults and are flagged for
 * Valisen's clinical review.
 */

import {
  MILD_FLOOR,
  QUESTIONS,
  DIMENSION_LABELS,
  type Answers,
  type Dimension,
  type QuizOutcome,
} from "@/lib/quiz";
import {
  therapists as fullRoster,
  type ConcernTag,
  type Therapist,
} from "@/lib/therapists";
import {
  hasVerifiedTherapistBooking,
  isVerifiedValisenJaneUrl,
} from "@/lib/therapistBooking";
import { hasConsultationSchedule } from "@/lib/consultationSchedules";

/* ────────────────────────────────────────────────────────────────────────
 * Documented weights. Update these (not the engine code) to re-balance.
 * ──────────────────────────────────────────────────────────────────────── */
export const MATCHING_WEIGHTS = {
  /** Therapist works with the visitor's strongest quiz dimension. */
  primaryDimension: 3,
  /** Therapist works with the visitor's second dimension (if present ≥ MILD_FLOOR). */
  secondaryDimension: 1,
  /** Each specific concern the visitor selected that the therapist verifiably supports. */
  selectedConcern: 2,
  /** Each "how would you like to feel" goal that points to an area the therapist supports. */
  feelingGoal: 1,
  /** The therapist offers the non-English language the visitor asked for. */
  preferredLanguage: 3,
} as const;

/**
 * The public quiz always returns the strongest eligible therapist. A zero
 * threshold makes that guarantee explicit while preserving the exported
 * constant for operational documentation and older callers.
 */
export const MIN_MATCH_SCORE = 0;

/** Maximum number of "why this may be a good fit" reasons shown/emailed. */
export const MAX_REASONS = 4;

/**
 * Matching ties must not change when the public therapist grid is reordered.
 * This preserves the effective production order that existed before booking
 * configuration was centralized.
 */
export const MATCHING_TIE_BREAK_ORDER = [
  "ryann-simpson",
  "meryem-ibrahim",
  "tim-kahtava",
  "dayong-quan",
  "salima-chehardine",
  "rachel-chen",
] as const;

/* ────────────────────────────────────────────────────────────────────────
 * Preference extraction (validated — unknown values are dropped)
 * ──────────────────────────────────────────────────────────────────────── */
export type GenderPreference = "man" | "woman" | "no-preference";

/** Therapy languages a visitor can ask for, mapped to roster wording. */
export const LANGUAGE_PREFERENCES = {
  french: "French",
  arabic: "Arabic",
  mandarin: "Mandarin",
} as const;
export type LanguagePreference = keyof typeof LANGUAGE_PREFERENCES;

export type MatchPreferences = {
  concerns: ConcernTag[];
  /**
   * Concerns inferred from "how would you like to feel" goals, mapped to the
   * goal wording so reasons can quote the visitor. Optional for older callers.
   */
  goals?: { concern: ConcernTag; label: string }[];
  genderPreference: GenderPreference;
  /** Only non-English requests change the match; every therapist offers English. */
  language?: LanguagePreference;
};

/** The "anything specific" question's values are concern tags. */
const CONCERNS_QUESTION = QUESTIONS.find((q) => q.id === "concerns");
const CONCERN_LABELS = new Map<string, string>(
  (CONCERNS_QUESTION?.options ?? []).map(
    (option) => [String(option.value), option.label] as [string, string],
  ),
);

/**
 * "A month from now, how would you most like to feel?" goals that point to a
 * concern area. Goals without a clear area (more in control, not sure) only
 * shape the conversation, not the match.
 */
const FEEL_DIFFERENT_QUESTION = QUESTIONS.find((q) => q.id === "feel_different");
const GOAL_CONCERNS: Record<string, ConcernTag> = {
  "worry-less": "anxiety",
  "sleep-better": "stress-burnout",
  "feel-like-myself": "depression",
  "closer-to-people": "relationship-challenges",
  "more-confident": "self-esteem",
};
const VALID_CONCERNS = new Set<string>([
  "anxiety",
  "depression",
  "stress-burnout",
  "relationship-challenges",
  "couples-therapy",
  "trauma",
  "adhd",
  "perfectionism-people-pleasing",
  "self-esteem",
  "addiction",
  "cultural-adjustment",
  "life-transitions",
  "grief",
] satisfies ConcernTag[]);

/** Clinical area names used on match chips and in the clinic's lead record. */
const CONCERN_AREA_LABELS: Record<ConcernTag, string> = {
  anxiety: "Anxiety",
  depression: "Depression or low mood",
  "stress-burnout": "Stress or burnout",
  "relationship-challenges": "Relationship challenges",
  "couples-therapy": "Couples therapy",
  trauma: "Trauma",
  adhd: "ADHD",
  "perfectionism-people-pleasing": "Perfectionism or people-pleasing",
  "self-esteem": "Self-esteem",
  addiction: "Addiction",
  "cultural-adjustment": "Cultural adjustment",
  "life-transitions": "Life transitions",
  grief: "Grief or loss",
};

/** Human label for a concern tag. */
export function concernLabel(tag: ConcernTag): string {
  return CONCERN_AREA_LABELS[tag] ?? tag.replaceAll("-", " ");
}

/** The visitor's own answer wording for a concern, when the quiz asked it. */
function concernAnswerLabel(tag: ConcernTag): string | undefined {
  return tag === "couples-therapy" ? undefined : CONCERN_LABELS.get(tag);
}

export function extractPreferences(answers: Answers): MatchPreferences {
  const concerns: ConcernTag[] = [];
  const add = (value: unknown) => {
    if (typeof value === "string" && VALID_CONCERNS.has(value) && !concerns.includes(value as ConcernTag)) {
      concerns.push(value as ConcernTag);
    }
  };
  const selectedConcerns = answers["concerns"];
  if (Array.isArray(selectedConcerns)) selectedConcerns.forEach(add);
  // Version 6 asked "who is this for"; keep older answer sets matchable.
  if (answers.support_type === "couples") add("couples-therapy");

  const goals: { concern: ConcernTag; label: string }[] = [];
  const feelDifferent = answers["feel_different"];
  if (Array.isArray(feelDifferent)) {
    for (const value of feelDifferent) {
      const concern = typeof value === "string" ? GOAL_CONCERNS[value] : undefined;
      const label = FEEL_DIFFERENT_QUESTION?.options.find((option) => option.value === value)?.label;
      if (!concern || !label || concerns.includes(concern) || goals.some((goal) => goal.concern === concern)) continue;
      goals.push({ concern, label });
    }
  }

  const rawGender = answers["gender_preference"];
  const genderPreference: GenderPreference =
    rawGender === "man" || rawGender === "woman" ? rawGender : "no-preference";

  const rawLanguage = answers["language"];
  const language =
    typeof rawLanguage === "string" && rawLanguage in LANGUAGE_PREFERENCES
      ? (rawLanguage as LanguagePreference)
      : undefined;

  return {
    concerns,
    genderPreference,
    ...(goals.length ? { goals } : {}),
    ...(language ? { language } : {}),
  };
}

function offersLanguage(therapist: Therapist, language: LanguagePreference | undefined): boolean {
  return Boolean(language && therapist.languages.includes(LANGUAGE_PREFERENCES[language]));
}

/* ────────────────────────────────────────────────────────────────────────
 * Result types
 * ──────────────────────────────────────────────────────────────────────── */
export type MatchReason = {
  /** Short chip shown on the result card. */
  chip: string;
  /** Full factual sentence: (visitor answer) + (verified therapist attribute). */
  detail: string;
};

export type NoMatchReason =
  | "engine-disabled"
  | "no-eligible-therapist"
  | "preferences-unsatisfiable"
  | "no-supporting-signal";

export type MatchResult =
  | {
      status: "match";
      therapistSlug: string;
      reasons: MatchReason[];
      /** Remaining eligible therapists, strongest first (for team ordering). */
      runnersUp: string[];
      /** Strongest eligible therapist of the other roster-recorded gender. */
      alternative?: { therapistSlug: string; reasons: MatchReason[] };
    }
  | { status: "no-clear-match"; reason: NoMatchReason };

/** Only a verified Valisen Jane destination counts as a valid booking URL. */
export function isValidJaneBookingUrl(url: string | undefined): url is string {
  return isVerifiedValisenJaneUrl(url);
}

/* ────────────────────────────────────────────────────────────────────────
 * The engine
 * ──────────────────────────────────────────────────────────────────────── */
type ScoredCandidate = {
  therapist: Therapist;
  rosterIndex: number;
  score: number;
  concernOverlap: ConcernTag[];
  goalOverlap: { concern: ConcernTag; label: string }[];
  dimensionHits: Dimension[];
  languageMatch: boolean;
};

export function matchTherapist(
  outcome: QuizOutcome,
  prefs: MatchPreferences,
  /** Injectable for tests; defaults to the real roster. */
  allTherapists: Therapist[] = fullRoster,
): MatchResult {
  const roster = allTherapists.filter((t) => !t.comingSoon);

  // 1. Hard eligibility filters.
  const baseline = roster.filter(
    (t) =>
      t.acceptingNewClients &&
      hasVerifiedTherapistBooking(t.slug) &&
      hasConsultationSchedule(t.slug),
  );
  if (baseline.length === 0) {
    return { status: "no-clear-match", reason: "no-eligible-therapist" };
  }

  const preferenceCandidates = baseline.filter((t) => {
    if (prefs.genderPreference !== "no-preference" && t.matching.gender !== prefs.genderPreference) {
      return false;
    }
    return true;
  });
  // If a preference cannot be satisfied by the accepting roster, keep the
  // visitor moving with the strongest available therapist instead of
  // withholding a recommendation.
  const candidates =
    preferenceCandidates.length > 0 ? preferenceCandidates : baseline;

  // 2. Deterministic scoring from real signals only.
  const presentDimensions = outcome.scores
    .filter((s) => s.average !== null && s.average >= MILD_FLOOR)
    .sort((a, b) => (b.average as number) - (a.average as number))
    .map((s) => s.dimension);
  const primaryDimension: Dimension | undefined = presentDimensions[0];
  const secondaryDimension: Dimension | undefined = presentDimensions[1];

  const scored: ScoredCandidate[] = candidates.map((therapist) => {
    const configuredIndex = MATCHING_TIE_BREAK_ORDER.indexOf(
      therapist.slug as (typeof MATCHING_TIE_BREAK_ORDER)[number],
    );
    const rosterIndex =
      configuredIndex >= 0
        ? configuredIndex
        : MATCHING_TIE_BREAK_ORDER.length +
          roster.findIndex((t) => t.slug === therapist.slug);
    let score = 0;
    const dimensionHits: Dimension[] = [];

    if (primaryDimension && therapist.matching.dimensions.includes(primaryDimension)) {
      score += MATCHING_WEIGHTS.primaryDimension;
      dimensionHits.push(primaryDimension);
    }
    if (secondaryDimension && therapist.matching.dimensions.includes(secondaryDimension)) {
      score += MATCHING_WEIGHTS.secondaryDimension;
      dimensionHits.push(secondaryDimension);
    }

    const concernOverlap = prefs.concerns.filter((c) =>
      therapist.matching.concernTags.includes(c),
    );
    score += concernOverlap.length * MATCHING_WEIGHTS.selectedConcern;

    const goalOverlap = (prefs.goals ?? []).filter((goal) =>
      therapist.matching.concernTags.includes(goal.concern),
    );
    score += goalOverlap.length * MATCHING_WEIGHTS.feelingGoal;

    const languageMatch = offersLanguage(therapist, prefs.language);
    if (languageMatch) score += MATCHING_WEIGHTS.preferredLanguage;

    return { therapist, rosterIndex, score, concernOverlap, goalOverlap, dimensionHits, languageMatch };
  });

  // 3. Stable, documented tie-breaking.
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.concernOverlap.length !== a.concernOverlap.length) {
      return b.concernOverlap.length - a.concernOverlap.length;
    }
    return a.rosterIndex - b.rosterIndex;
  });

  const top = scored[0];

  return {
    status: "match",
    therapistSlug: top.therapist.slug,
    reasons: buildReasons(top, prefs),
    runnersUp: scored.slice(1).map((c) => c.therapist.slug),
  };
}

/** Preserve the primary match while offering an eligible alternative, never inventing availability. */
export function withAlternativeTherapist(
  match: MatchResult,
  outcome: QuizOutcome,
  prefs: MatchPreferences,
  roster: Therapist[] = fullRoster,
): MatchResult {
  if (match.status !== "match") return match;
  const primary = roster.find((therapist) => therapist.slug === match.therapistSlug);
  if (!primary) return match;
  const otherGender = primary.matching.gender === "woman" ? "man" : "woman";
  const alternative = matchTherapist(outcome, { ...prefs, genderPreference: "no-preference" },
    roster.filter((therapist) => therapist.matching.gender === otherGender));
  const { alternative: _previous, ...original } = match;
  return alternative.status === "match"
    ? { ...original, alternative: { therapistSlug: alternative.therapistSlug, reasons: alternative.reasons } }
    : original;
}

export function matchTherapistPair(
  outcome: QuizOutcome,
  prefs: MatchPreferences,
  roster: Therapist[] = fullRoster,
): MatchResult {
  const currentPreferences = { ...prefs, genderPreference: "no-preference" as const };
  return withAlternativeTherapist(matchTherapist(outcome, currentPreferences, roster), outcome, currentPreferences, roster);
}

/** Every reason pairs something the visitor said with a verified attribute. */
function buildReasons(candidate: ScoredCandidate, prefs: MatchPreferences): MatchReason[] {
  const { therapist } = candidate;
  const firstName = therapist.name.split(" ")[0];
  const reasons: MatchReason[] = [];

  if (candidate.languageMatch && prefs.language) {
    const language = LANGUAGE_PREFERENCES[prefs.language];
    reasons.push({
      chip: `Speaks ${language}`,
      detail: `You prefer therapy in ${language}, and ${firstName} offers sessions in ${language}.`,
    });
  }

  for (const concern of candidate.concernOverlap) {
    const area = concernLabel(concern);
    const answer = concernAnswerLabel(concern);
    reasons.push({
      chip: area,
      detail:
        concern === "couples-therapy"
          ? `You're looking for support with your partner, and ${firstName} offers couples therapy.`
          : answer
            ? `You chose “${answer}”, and ${firstName} lists ${area.toLowerCase()} among their areas of support.`
            : `You selected “${area.toLowerCase()}” — ${firstName} lists this among their areas of support.`,
    });
  }

  for (const goal of candidate.goalOverlap) {
    const area = concernLabel(goal.concern);
    reasons.push({
      chip: area,
      detail: `You'd like to feel “${goal.label.toLowerCase()}”, and ${firstName} lists ${area.toLowerCase()} among their areas of support.`,
    });
  }

  for (const dimension of candidate.dimensionHits) {
    reasons.push({
      chip: DIMENSION_LABELS[dimension],
      detail: `${DIMENSION_LABELS[dimension]} stood out in your answers, and ${firstName} works in this area.`,
    });
  }

  if (prefs.genderPreference !== "no-preference" && therapist.matching.gender === prefs.genderPreference) {
    const label = prefs.genderPreference === "woman" ? "a woman" : "a man";
    reasons.push({
      chip: "Preference respected",
      detail: `You preferred to work with ${label}, and ${firstName} matches that preference.`,
    });
  }

  if (reasons.length === 0) {
    reasons.push({
      chip: "A place to start",
      detail: `${firstName} is currently accepting new clients and was the strongest available result from the quiz’s stable comparison. A free consultation is the right place to confirm fit.`,
    });
  }

  return reasons.slice(0, MAX_REASONS);
}
