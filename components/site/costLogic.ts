import { COUPLES_SESSIONS, CURRENT_THERAPIST_SESSION_PRICE, THERAPY_SESSION_DURATION_MINUTES } from "@/lib/therapists";

/** The standard individual fee is used, because it is the highest, so nobody is told too little. */
const INDIVIDUAL = CURRENT_THERAPIST_SESSION_PRICE;
const COUPLE = COUPLES_SESSIONS[0].price;

type Billing = "bill" | "pshcp" | "receipt" | "other" | "none";
export const COST_INSURERS: Array<{ label: string; kind: Billing; insurer: string | null }> = [
  { label: "Sun Life", kind: "bill", insurer: "Sun Life" },
  { label: "Canada Life", kind: "bill", insurer: "Canada Life" },
  { label: "Manulife", kind: "bill", insurer: "Manulife" },
  { label: "Desjardins", kind: "bill", insurer: "Desjardins" },
  { label: "Public Service Health Care Plan", kind: "pshcp", insurer: "Canada Life (PSHCP)" },
  { label: "GreenShield", kind: "receipt", insurer: "GreenShield" },
  { label: "Another one, or I'm not sure", kind: "other", insurer: "I'm not sure" },
  { label: "I don't have insurance", kind: "none", insurer: "I'm paying myself" },
];
export const COST_SHARES: Array<{ label: string; percent: number | null }> = [
  { label: "All of it", percent: 100 },
  { label: "80%", percent: 80 },
  { label: "50%", percent: 50 },
  { label: "I don't know", percent: null },
];
export const COST_WHO: Array<{ label: string; fee: number; who: "me" | "couple" | "child" }> = [
  { label: "Just me", fee: INDIVIDUAL, who: "me" },
  { label: "Me and my partner", fee: COUPLE, who: "couple" },
  { label: "My child or teen", fee: INDIVIDUAL, who: "child" },
];

type Step = "insurer" | "share" | "who";
export const COST_QUESTIONS: Record<Step, { ask: string; options: string[] }> = {
  insurer: { ask: "Who's your insurer?", options: COST_INSURERS.map((item) => item.label) },
  share: { ask: "How much of each session does your plan pay?", options: COST_SHARES.map((item) => item.label) },
  who: { ask: "Who is it for?", options: COST_WHO.map((item) => item.label) },
};

export function costPath(answers: number[]): Step[] {
  const kind = answers.length ? COST_INSURERS[answers[0]].kind : "bill";
  return kind === "pshcp" || kind === "none" ? ["insurer", "who"] : ["insurer", "share", "who"];
}

const money = (amount: number) => `$${Number.isInteger(amount) ? amount : amount.toFixed(2)}`;

export type CostResult = { label: string; amount: string; per: string; bill: string; note: string };

export function costResult(answers: number[]): CostResult {
  const { label: name, kind } = COST_INSURERS[answers[0]];
  const { fee, who } = COST_WHO[answers[answers.length - 1]];
  const percent = kind === "pshcp" ? 80 : kind === "none" ? 0 : COST_SHARES[answers[1]].percent;
  const full = money(fee);
  const per = `for a ${THERAPY_SESSION_DURATION_MINUTES}-minute session`;
  const note = who === "couple" && kind !== "none" ? "Not every plan covers couples therapy, so ask yours first." : "";
  if (kind === "none") {
    return { label: "You'd pay", amount: full, per, bill: "That's the full fee. Your first call is free, so you can talk to us before you spend anything.", note };
  }
  if (percent === null) {
    return {
      label: "The most you'd pay is",
      amount: full,
      per,
      bill: 'To get your real number, ask your insurer: "How much do you pay per session for a Registered Psychotherapist or a Registered Social Worker?"',
      note: [kind === "receipt" ? `You pay ${full} first, and we give you an official receipt to claim it back.` : "", note].filter(Boolean).join(" "),
    };
  }
  const back = money((fee * percent) / 100);
  const bill = {
    bill: `If your plan is eligible, we bill ${name} for you, so you only pay your part.`,
    pshcp: "This plan pays 80%, up to $4,000 a year. We can send eligible claims to Canada Life for you.",
    receipt: `We don't bill ${name} directly. You pay ${full} first, then claim ${back} back with our receipt.`,
    other: `Tell us your insurer when you book. If we can bill them, you only pay your part. If not, you pay ${full} first and claim ${back} back.`,
  }[kind];
  return { label: "You'd pay about", amount: money((fee * (100 - percent)) / 100), per, bill, note };
}
