import { getActiveTherapists, getVerifiedLanguages } from "@/lib/therapists";

export const REFERRAL_CONSENT_VERSION = "2026-12-03-secure-v1";
export const REFERRAL_CONSENT = "I confirm that I am an authorized healthcare professional and have the patient's consent to share these contact details with Valisen for private psychotherapy referral coordination. Valisen may contact the patient using the selected method. Clinical updates to the referring provider require separate authorization.";
export const REFERRAL_ACTION = "provider_referral";
export const REFERRAL_GUIDE_URL = "/referrals/guide";
export function getReferralTherapists() {
  return getActiveTherapists().filter(therapist => therapist.referralEligible === true);
}
export const REFERRAL_REASONS = ["Anxiety", "OCD", "Depression", "Stress and burnout", "Trauma", "Relationship concerns", "Life transitions", "Emotional regulation", "Grief and loss", "Self-esteem", "Work and academic stress", "Family or interpersonal concerns", "General psychotherapy support"] as const;
export type ReferralFields = {
  providerName: string; providerRole: string; organization: string; providerPhone: string;
  patientName: string; patientPhone: string; patientEmail: string; contactMethod: string;
  language: string; therapist: string; consent: boolean;
};
export const EMPTY_REFERRAL: ReferralFields = {
  providerName: "", providerRole: "", organization: "", providerPhone: "",
  patientName: "", patientPhone: "", patientEmail: "", contactMethod: "phone", language: "No preference", therapist: "flexible", consent: false,
};
export type ReferralErrors = Partial<Record<keyof ReferralFields, string>>;
export function validateReferral(value: unknown): { ok: true; data: ReferralFields } | { ok: false; errors: ReferralErrors } {
  const input = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const data = { ...EMPTY_REFERRAL };
  const errors: ReferralErrors = {};
  for (const key of Object.keys(EMPTY_REFERRAL) as (keyof ReferralFields)[]) {
    if (key === "consent") { data.consent = input.consent === true; continue; }
    const raw = input[key];
    data[key] = typeof raw === "string" ? raw.trim() : "";
    if (typeof raw !== "string" || data[key].length > 200 || [...data[key]].some(ch => ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127)) errors[key] = "Enter a single line of up to 200 characters.";
  }
  for (const key of ["providerName", "providerRole", "organization", "patientName"] as const) {
    if (!data[key]) errors[key] = "This field is required.";
  }
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phone = (s: string) => /^[+\d\s().-]+$/.test(s) && s.replace(/\D/g, "").length >= 10 && s.replace(/\D/g, "").length <= 15;
  if (!phone(data.providerPhone)) errors.providerPhone = "Enter a valid provider phone number.";
  if (data.contactMethod === "email") data.patientPhone = "";
  if (data.contactMethod === "phone") data.patientEmail = "";
  if (data.patientPhone && !phone(data.patientPhone)) errors.patientPhone = "Enter a valid patient phone number.";
  if (data.patientEmail && !email.test(data.patientEmail)) errors.patientEmail = "Enter a valid patient email.";
  if (!["phone", "email"].includes(data.contactMethod)) errors.contactMethod = "Choose phone or email.";
  if (data.contactMethod === "phone" && !data.patientPhone) errors.patientPhone = "A phone number is required for phone contact.";
  if (data.contactMethod === "email" && !data.patientEmail) errors.patientEmail = "An email is required for email contact.";
  if (!["No preference", ...getVerifiedLanguages(getReferralTherapists())].includes(data.language)) errors.language = "Choose a listed language.";
  if (!["flexible", ...getReferralTherapists().map(t => t.slug)].includes(data.therapist)) errors.therapist = "Choose a listed therapist.";
  if (!data.consent) errors.consent = "Patient authorization is required to submit a referral.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
