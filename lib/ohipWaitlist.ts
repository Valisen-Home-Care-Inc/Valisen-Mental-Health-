/**
 * OHIP physician psychotherapy waitlist — shared (client + server) contract.
 *
 * Collects only what is needed to administer the waitlist and coordinate a
 * physician referral. No health card numbers, symptoms or clinical history.
 * Consent wording is versioned; a change to any wording requires a new
 * version so stored consent records always match what the person saw.
 */

export const OHIP_WAITLIST_ACTION = "ohip_waitlist";

/**
 * One required consent covers waitlist administration AND messages about
 * private psychotherapy (clinic decision, 2026-12-05). Private-option
 * messages can still be unsubscribed from separately at any time without
 * affecting the waitlist; that unsubscribe path must remain available.
 */
export const OHIP_REQUIRED_CONSENT = {
  key: "waitlist_administration",
  version: "ohip-waitlist-combined-2026-12-05",
  text: "I agree that Valisen Mental Health may collect and use the information in this form to administer the OHIP physician psychotherapy waitlist, coordinate my physician referral, and contact me about appointments for this service. I also agree that Valisen may contact me by email, phone or text message about its private, fee-based psychotherapy services, which are not covered by OHIP. I can unsubscribe from messages about private services at any time without affecting my place on the waitlist. I understand that joining the waitlist is not a referral, does not book an appointment, and does not guarantee OHIP eligibility, coverage or an appointment date.",
} as const;

/** Ledger key for the private-services messaging part of the combined consent. */
export const PRIVATE_OPTIONS_CONSENT_KEY = "private_options_contact";

export const CONTACT_METHODS = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone call" },
] as const;

export const REFERRAL_STATUSES = [
  { value: "not_yet", label: "I have not asked a physician yet" },
  { value: "requested", label: "I have asked my physician for a referral" },
  { value: "sent", label: "My physician has sent a referral to Valisen" },
  { value: "no_physician", label: "I do not currently have a family physician" },
] as const;

/** Staff workflow stages (admin only; never shown to registrants). */
export const WAITLIST_STAGES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "referral_received", label: "Referral received" },
  { value: "booked", label: "Appointment booked" },
  { value: "closed", label: "Closed" },
] as const;
export type WaitlistStage = (typeof WAITLIST_STAGES)[number]["value"];
export const isWaitlistStage = (value: unknown): value is WaitlistStage =>
  WAITLIST_STAGES.some((stage) => stage.value === value);

export type ContactMethod = (typeof CONTACT_METHODS)[number]["value"];
export type ReferralStatus = (typeof REFERRAL_STATUSES)[number]["value"];

export type OhipWaitlistFields = {
  fullName: string;
  email: string;
  phone: string;
  contactMethod: ContactMethod | "";
  referralStatus: ReferralStatus | "";
  ontarioResident: boolean;
  requiredConsent: boolean;
};

export const EMPTY_OHIP_WAITLIST: OhipWaitlistFields = {
  fullName: "",
  email: "",
  phone: "",
  contactMethod: "",
  referralStatus: "",
  ontarioResident: false,
  requiredConsent: false,
};

export type OhipWaitlistErrors = Partial<Record<keyof OhipWaitlistFields, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u;

export function normalizePhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

function isValidPhone(raw: string): boolean {
  if (!/^[+\d\s().-]+$/.test(raw)) return false;
  const digits = normalizePhone(raw);
  return digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
}

/** Server and client run the same rules; the server never trusts the client. */
export function validateOhipWaitlist(
  value: unknown,
): { ok: true; data: OhipWaitlistFields } | { ok: false; errors: OhipWaitlistErrors } {
  const input =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};
  const text = (key: string, max: number) => {
    const raw = input[key];
    return typeof raw === "string" ? raw.trim().replace(/\s+/g, " ").slice(0, max + 1) : "";
  };
  const data: OhipWaitlistFields = {
    fullName: text("fullName", 120),
    email: text("email", 254).toLowerCase(),
    phone: text("phone", 30),
    contactMethod: text("contactMethod", 10) as OhipWaitlistFields["contactMethod"],
    referralStatus: text("referralStatus", 20) as OhipWaitlistFields["referralStatus"],
    ontarioResident: input.ontarioResident === true,
    requiredConsent: input.requiredConsent === true,
  };
  const errors: OhipWaitlistErrors = {};

  if (data.fullName.length < 2 || data.fullName.length > 120 || !NAME_PATTERN.test(data.fullName)) {
    errors.fullName = "Enter your full name.";
  }
  if (!EMAIL_PATTERN.test(data.email) || data.email.length > 254) {
    errors.email = "Enter a valid email address.";
  }
  if (!isValidPhone(data.phone)) {
    errors.phone = "Enter a 10-digit phone number.";
  }
  if (!CONTACT_METHODS.some((option) => option.value === data.contactMethod)) {
    errors.contactMethod = "Choose how you would like us to contact you.";
  }
  if (!REFERRAL_STATUSES.some((option) => option.value === data.referralStatus)) {
    errors.referralStatus = "Tell us where you are with a physician referral.";
  }
  if (!data.ontarioResident) {
    errors.ontarioResident = "OHIP-insured services are for Ontario residents.";
  }
  if (!data.requiredConsent) {
    errors.requiredConsent = "This consent is needed to place you on the waitlist.";
  }

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

export const WITHDRAW_SCOPES = ["private_options_contact", "all"] as const;
export type WithdrawScope = (typeof WITHDRAW_SCOPES)[number];

/** 32 random bytes, base64url — the only credential needed to withdraw. */
export const WITHDRAWAL_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
