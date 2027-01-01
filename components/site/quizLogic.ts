import {
  getActiveTherapists,
  getAcceptingTherapists,
  type ConcernTag,
  type Therapist,
} from "@/lib/therapists";
import { getConsultationRequestUrl } from "@/lib/intake";
import { firstName, siteProfile } from "@/components/site/team";

/** Only facts from the verified matching data in lib/therapists.ts decide who is suggested. */
type Option = { label: string; value: string; with?: string };
type Question = { ask: string; options: Option[] };
type Step = "who" | "me" | "couple" | "child" | "lang" | "pref";

export const QUIZ: Record<Step, Question> = {
  who: {
    ask: "Who is this for?",
    options: [
      { label: "Me", value: "me" },
      { label: "Me and my partner", value: "couple" },
      { label: "My child or teen", value: "child" },
    ],
  },
  me: {
    ask: "What's closest to how you feel?",
    options: [
      { label: "My mind won't switch off", value: "anxiety", with: "anxiety" },
      { label: "Everything feels heavy", value: "depression", with: "low mood" },
      { label: "I'm exhausted, and rest doesn't help", value: "stress-burnout", with: "burnout" },
      { label: "Something happened, and it still affects me", value: "trauma", with: "trauma" },
      { label: "I lost someone, or something", value: "grief", with: "grief" },
      { label: "I can't focus or keep up", value: "adhd", with: "ADHD and focus" },
      { label: "I never feel good enough", value: "self-esteem", with: "self-esteem" },
      { label: "My relationships aren't working", value: "relationship-challenges", with: "relationships" },
      { label: "Everything in my life is changing", value: "life-transitions", with: "big life changes" },
      { label: "I'm drinking or using more than I want to", value: "addiction", with: "addiction" },
    ],
  },
  couple: {
    ask: "What's going on between you?",
    options: [
      { label: "We keep having the same fight", value: "couples-therapy", with: "couples who are stuck in the same fight" },
      { label: "Trust was broken", value: "couples-therapy", with: "couples when trust has been broken" },
      { label: "We've grown apart", value: "couples-therapy", with: "couples who have grown apart" },
      { label: "We have a big decision to make", value: "couples-therapy", with: "couples facing a big decision" },
    ],
  },
  child: {
    ask: "What have you noticed?",
    options: [
      { label: "A lot of worry or fear", value: "child", with: "worry and fear in kids and teens" },
      { label: "Anger or meltdowns", value: "child", with: "big feelings in kids and teens" },
      { label: "Trouble at school, or with focus", value: "child", with: "school stress and focus in kids and teens" },
      { label: "Pulling away from people", value: "child", with: "kids and teens who are pulling away" },
      { label: "A hard time after a big change", value: "child", with: "kids and teens after a big change" },
    ],
  },
  lang: {
    ask: "What language is easiest for you?",
    options: ["English", "Arabic", "French", "Mandarin"].map((label) => ({ label, value: label })),
  },
  pref: {
    ask: "Who would you be more comfortable with?",
    options: [
      { label: "A woman", value: "woman" },
      { label: "A man", value: "man" },
      { label: "Either is fine", value: "any" },
    ],
  },
};

/** When more than one person fits. Meryem is last because she is only here as needed. */
const TIE_ORDER = ["ryann-simpson", "tim-kahtava", "dayong-quan", "salima-chehardine", "rachel-chen", "meryem-ibrahim"];

function roster(): Therapist[] {
  const accepting = getAcceptingTherapists();
  const rank = (slug: string) => (TIE_ORDER.indexOf(slug) + 1 || TIE_ORDER.length + 1);
  return [...(accepting.length > 0 ? accepting : getActiveTherapists())].sort((a, b) => rank(a.slug) - rank(b.slug));
}

const picked = (step: Step, answers: number[], index: number) => QUIZ[step].options[answers[index]];

export function quizPath(answers: number[]): Step[] {
  const who = answers.length ? (picked("who", answers, 0).value as "me" | "couple" | "child") : "me";
  return who === "child" ? ["who", "child"] : ["who", who, "lang", "pref"];
}

export type QuizResult = { slug: string; first: string; name: string; photo: string; position: string; why: string; note: string; bookHref: string; profileHref: string };

function result(therapist: Therapist, why: string, note: string, service?: "couples" | "child-youth"): QuizResult {
  const book = getConsultationRequestUrl(therapist.slug, "finder_result");
  return {
    slug: therapist.slug,
    first: firstName(therapist),
    name: therapist.name,
    photo: therapist.photo ?? "",
    position: siteProfile(therapist).heroPosition,
    why,
    note,
    bookHref: service ? `${book}&service=${service}` : book,
    profileHref: therapist.profileUrl,
  };
}

/** Null only if nobody on the team can take this request, and then the quiz offers a call. */
export function quizMatch(answers: number[]): QuizResult | null {
  const who = picked("who", answers, 0).value as "me" | "couple" | "child";
  const what = picked(who, answers, 1);
  const team = roster();
  if (who === "child") {
    const match = team.find((therapist) => therapist.matching.populations.includes("children-6-plus"));
    if (!match) return null;
    return result(match, `${firstName(match)} works with ${what.with}, from age 6. The first call is with you, the parent.`, "", "child-youth");
  }

  let pool = who === "couple" ? team.filter((therapist) => therapist.matching.populations.includes("couples")) : team;
  if (pool.length === 0) return null;
  const narrow = (keep: (therapist: Therapist) => boolean) => {
    const next = pool.filter(keep);
    if (next.length > 0) pool = next;
    return next.length > 0;
  };
  narrow((therapist) => therapist.matching.concernTags.includes(what.value as ConcernTag));
  const language = picked("lang", answers, 2).value;
  const preference = picked("pref", answers, 3).value;
  const speaks = narrow((therapist) => therapist.languages.includes(language));
  const suits = preference === "any" || narrow((therapist) => therapist.matching.gender === preference);

  const match = pool[0];
  const note = !speaks
    ? `We don't have ${language === "Arabic" ? "an" : "a"} ${language}-speaking therapist for this right now, so this session would be in English. Call us and we can talk it through.`
    : !suits
      ? `We don't have a ${preference} who fits both this and your language right now. If that matters to you, call us.`
      : "";
  const why = `${firstName(match)} works with ${what.with}${speaks && language !== "English" ? `, and offers sessions in ${language}` : ""}.`;
  return result(match, why, note, who === "couple" ? "couples" : undefined);
}
