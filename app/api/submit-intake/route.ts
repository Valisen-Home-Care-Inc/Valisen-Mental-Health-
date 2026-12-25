import { createHash } from "node:crypto";
import { hasPrivatePayAcknowledgement, PRIVATE_PAY_ACKNOWLEDGEMENT, PRIVATE_PAY_ACKNOWLEDGEMENT_ERROR, PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION } from "@/lib/privatePayAcknowledgement";
import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import nodemailer from "nodemailer";
import {
  getPreferredTherapistLabel,
  isSpecificTherapistSlug,
  normalizePreferredTherapist,
  type SpecificTherapistSlug,
} from "@/lib/intake";
import {
  CONSULTATION_AVAILABILITY_WINDOWS,
  CONSULTATION_DAYS,
  CONSULTATION_DAYS_LABEL,
  isConsultationAvailability,
  isInsurerOption,
  isValidConsultationPhone,
  type ConsultationAvailability,
} from "@/lib/consultation";
import {
  getCompletedSubmissionRecord,
  isRateLimited,
  markSubmissionCompleted,
} from "@/lib/server/rateLimit";
import { verifyTurnstile } from "@/lib/server/turnstile";
import {
  CHECKPOINT_CONSULTATION_SOURCE,
  parseCheckpointConsultationAttribution,
  type CheckpointConsultationAttribution,
} from "@/lib/checkpoints/consultationAttribution";
import {
  createCheckpointAttributionRepairToken,
  recordCheckpointAttribution,
} from "@/lib/server/checkpointAttributionRepair";
import {
  hasJsonContentType,
  isSameOriginRequest,
  readBoundedJson,
} from "@/lib/server/httpRequestSecurity";
import {
  cleanCampaignAttribution,
  type CampaignAttribution,
} from "@/lib/campaignAttribution";
import {
  isConsultationSourceDetail,
  sourceKindFromDetail,
} from "@/lib/consultationCrm";
import { isValidSubmissionToken } from "@/lib/quizLead";
import {
  getQuizLeadStore,
  hashSubmissionToken,
  type StoredQuizLead,
} from "@/lib/server/quizLeadStore";
import {
  claimConsultationNotification,
  completeConsultationNotificationClaim,
  upsertConsultationLead,
  type ConsultationLeadRecordResult,
} from "@/lib/server/growthRepository";
import { googleAdsSessionIdIsValid } from "@/lib/googleAdsJourney";
import { prepareGoogleAdsConsultationConversion } from "@/lib/server/googleAdsConsultationConversion";
import { getVerifiedGoogleAdsJourney } from "@/lib/server/googleAdsRequest";
import { buildConsultationConfirmationEmail } from "@/lib/server/consultationConfirmationEmail";
import { buildConsultationContactEmail } from "@/lib/server/consultationContactEmail";
import { contactFirstBookingReady } from "@/lib/server/contactFirstReadiness";
import { consultationContinuationConfigured, createConsultationContinuation, verifyConsultationContinuation } from "@/lib/server/consultationContinuation";
import { parseQuizConsultationSlot, QUIZ_BOOKING_CONSENT_TEXT, QUIZ_BOOKING_CONSENT_VERSION, type QuizConsultationSlot } from "@/lib/quizConsultation";
import { buildQuizConsultationBookingEmail } from "@/lib/server/quizConsultationEmail";
import { consultationPoolForConcept } from "@/lib/paidSearchConcepts";
import { getTherapistBySlug } from "@/lib/therapists";
import { buildNamedConsultationEmail } from "@/lib/server/namedConsultationEmail";
import { LANDING_BOOKING_CONSENT, LANDING_BOOKING_CONSENT_VERSION, LEGACY_LANDING_BOOKING_CONSENT, type LandingLocale } from "@/lib/paidSearchLocale";
import { SCHEDULED_CONSULTATION_THERAPISTS, isRequestOnlyTherapist, usualConsultationHoursText, type ConsultationTherapist } from "@/lib/consultationSchedules";
import {
  claimConsultationSlot,
  markConsultationSlotBooked,
} from "@/lib/server/consultationBookingRepository";

export const runtime = "nodejs";

const CLINIC_EMAIL = "info@valisenmentalhealth.com";
const MAX_BODY_BYTES = 24_000;
const CONSENT_TEXT =
  "I consent to Valisen Mental Health using the name, email address, and phone number I have provided to contact me regarding my consultation request and to coordinate a consultation within my preferred availability.";
const CONSENT_VERSION = "consultation-coordination-v1";

const THERAPY_TYPES = new Set([
  "Individual Therapy",
  "Couples Therapy",
  "Family Therapy",
  "Child and Youth Therapy",
  "Not Sure",
]);
const THERAPIST_EMAILS: Record<SpecificTherapistSlug, string | undefined> = {
  "ryann-simpson": process.env.RYANN_SIMPSON_EMAIL,
  "meryem-ibrahim": process.env.MERYEM_IBRAHIM_EMAIL,
  "tim-kahtava": process.env.TIM_KAHTAVA_EMAIL,
  "dayong-quan": process.env.DAYONG_QUAN_EMAIL,
  "salima-chehardine": process.env.SALIMA_CHEHARDINE_EMAIL,
  "rachel-chen": process.env.RACHEL_CHEN_EMAIL,
};

const ALLOW_SELF_SIGNED_SMTP_CERT =
  process.env.NODE_ENV === "development" &&
  process.env.SMTP_ALLOW_SELF_SIGNED_CERT === "true";

const HEADER_ROW = [
  "Timestamp",
  "First Name",
  "Last Name",
  "Email",
  "Phone",
  "Postal Code",
  "Reason",
  "Preferred Therapist",
  "Consent",
  "Days",
  "Time of Day",
  "Notes",
  "Request ID",
  "Consent Version",
  "Consent Language",
  "CTA Source",
  "Bot Verification",
  "Form Duration Seconds",
  "Checkpoint Code",
  "Checkpoint Placement ID",
  "Checkpoint Session ID",
  "Checkpoint Attribution Status",
];

const ALLOWED_KEYS = new Set([
  "bookingStage",
  "continuationToken",
  "formVariant",
  "landingConcept",
  "landingLocale",
  "consultationLanguage",
  "consultationDate",
  "consultationTime",
  "clientSubmissionId",
  "formStartedAt",
  "firstName",
  "lastName",
  "email",
  "phone",
  "reason",
  "preferredTherapist",
  "notes",
  "insurer",
  "preferredSlotLabel",
  "days",
  "timeOfDay",
  "consent",
  "consentLanguage",
  "consentVersion",
  "privatePayAcknowledged",
  "privatePayAcknowledgementVersion",
  "source",
  "quizSubmissionToken",
  "funnelSessionId",
  "googleAdsSessionId",
  "googleAdsJourneyToken",
  "attribution",
  "checkpointAttribution",
  "website",
  "turnstileToken",
]);

type IntakePayload = {
  bookingStage?: "contact" | "booking";
  previousContactReference?: string;
  landingConcept?: string;
  landingLocale?: LandingLocale;
  consultationLanguage?: string;
  pool?: ConsultationTherapist[];
  formVariant?: "welcome" | "quiz_calendar" | "website";
  bookedSlot?: QuizConsultationSlot;
  clientSubmissionId: string;
  formStartedAt: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  reason: string;
  preferredTherapist?: string;
  notes?: string;
  days: string[];
  timeOfDay: ConsultationAvailability;
  consent: true;
  consentLanguage: string;
  consentVersion: string;
  privatePayAcknowledgementVersion: string;
  source?: string;
  quizSubmissionToken?: string;
  funnelSessionId?: string;
  googleAdsSessionId?: string;
  googleAdsJourneyToken?: string;
  attribution?: CampaignAttribution;
  checkpointAttribution?: CheckpointConsultationAttribution;
  website?: string;
  turnstileToken: string;
};

function requestIp(request: NextRequest): string {
  return (
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

function cleanSingleLine(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function cleanNotes(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, 1500);
}

function validEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validSubmissionId(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9-]{16,80}$/.test(value);
}

function badRequest(error: string, status = 400) {
  return NextResponse.json(
    { error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function parsePayload(body: unknown): { payload?: IntakePayload; error?: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request." };
  }
  const input = body as Record<string, unknown>;
  if (Object.keys(input).some((key) => !ALLOWED_KEYS.has(key))) {
    return { error: "Invalid request fields." };
  }
  if (input.formVariant !== undefined && input.formVariant !== "welcome" && input.formVariant !== "quiz_calendar" && input.formVariant !== "website") {
    return { error: "Invalid consultation form." };
  }
  const isQuizBooking = input.formVariant === "quiz_calendar";
  const isWelcomeBooking = input.formVariant === "welcome";
  const isWebsiteBooking = input.formVariant === "website";
  const bookingStage = input.bookingStage;
  if (bookingStage !== undefined && (!(isWelcomeBooking || isWebsiteBooking) || (bookingStage !== "contact" && bookingStage !== "booking"))) return { error: "Invalid booking stage." };
  if (isWebsiteBooking && !bookingStage) return { error: "Please submit your contact details before booking." };
  if (input.continuationToken !== undefined && bookingStage !== "booking") return { error: "Invalid booking continuation." };
  const landingConcept = input.landingConcept;
  if (landingConcept !== undefined && (typeof landingConcept !== "string" || !landingConcept || !isWelcomeBooking)) return { error: "Invalid landing calendar." };
  const eligiblePool = consultationPoolForConcept(landingConcept as string | undefined);
  if (!eligiblePool?.length) return { error: "Invalid landing calendar." };
  // Anyone with consultation hours can be asked for; only some can be booked online.
  const requestablePool = landingConcept ? eligiblePool : SCHEDULED_CONSULTATION_THERAPISTS;
  if ((isQuizBooking || isWebsiteBooking) && input.preferredTherapist && input.preferredTherapist !== "flexible" && !requestablePool.some((slug) => slug === input.preferredTherapist)) return { error: "Invalid consultation therapist." };
  const selectedTherapist = (landingConcept || isQuizBooking || isWebsiteBooking) && typeof input.preferredTherapist === "string" && requestablePool.some((slug) => slug === input.preferredTherapist)
    ? getTherapistBySlug(input.preferredTherapist) : null;
  if (landingConcept && !selectedTherapist) return { error: "Please choose a therapist from this page." };
  const pool = selectedTherapist ? [selectedTherapist.slug as ConsultationTherapist] : eligiblePool;
  // The clinic calls these therapists before agreeing a time, so no slot can be claimed.
  if (input.consultationDate !== undefined && isRequestOnlyTherapist(selectedTherapist?.slug)) {
    return { error: "Our team arranges calls with this therapist. Please refresh the page and send your request, or call 613-707-0333." };
  }
  const consultationLanguage = typeof input.consultationLanguage === "string" ? input.consultationLanguage : undefined;
  if (landingConcept && (!consultationLanguage || !selectedTherapist?.languages.includes(consultationLanguage))) return { error: "Please choose an available consultation language." };
  if (!landingConcept && input.consultationLanguage !== undefined) return { error: "Invalid consultation language." };
  const landingLocale = (input.landingLocale ?? "en") as LandingLocale;
  if (landingConcept && !["en", ...(landingConcept === "arabic" ? ["ar"] : landingConcept === "mandarin" ? ["zh-Hans"] : [])].includes(landingLocale)) return { error: "Invalid page language." };
  if (!landingConcept && input.landingLocale !== undefined) return { error: "Invalid page language." };
  const hasConsultationDate = input.consultationDate !== undefined;
  const hasConsultationTime = input.consultationTime !== undefined;
  if (hasConsultationDate !== hasConsultationTime) {
    return { error: "Please choose both a consultation date and time." };
  }
  const bookedSlot =
    (isQuizBooking || isWelcomeBooking || isWebsiteBooking) && hasConsultationDate
      ? parseQuizConsultationSlot(input.consultationDate, input.consultationTime, new Date(), pool)
      : null;
  if (isQuizBooking && (!bookedSlot || !isValidSubmissionToken(input.quizSubmissionToken) || input.source !== "quiz_result")) {
    return { error: "Please choose a valid consultation date and time from your quiz results." };
  }
  if ((isWelcomeBooking || isWebsiteBooking) && hasConsultationDate && !bookedSlot) {
    return { error: "Please choose an available consultation date and time." };
  }
  if (!isQuizBooking && !isWelcomeBooking && !isWebsiteBooking && hasConsultationDate) {
    return { error: "Invalid consultation fields." };
  }
  if ((landingConcept && bookingStage !== "contact" || bookingStage === "booking") && !bookedSlot) return { error: "Please choose an available therapist consultation time." };
  if (bookingStage === "contact" && hasConsultationDate) return { error: "Contact requests cannot reserve an appointment." };
  const legacyConsent = landingConcept && bookingStage === undefined && input.consentVersion === "landing-consultation-booking-v2";
  const consentText = landingConcept ? (legacyConsent ? LEGACY_LANDING_BOOKING_CONSENT[landingLocale] : LANDING_BOOKING_CONSENT[landingLocale]) : isQuizBooking ? QUIZ_BOOKING_CONSENT_TEXT : CONSENT_TEXT;
  const consentVersion = landingConcept ? (legacyConsent ? "landing-consultation-booking-v2" : LANDING_BOOKING_CONSENT_VERSION) : isQuizBooking ? QUIZ_BOOKING_CONSENT_VERSION : CONSENT_VERSION;
  if (!validSubmissionId(input.clientSubmissionId)) {
    return { error: "Invalid submission identifier." };
  }

  const firstName = cleanSingleLine(input.firstName, 80);
  const lastName = cleanSingleLine(input.lastName, 80);
  const email = cleanSingleLine(input.email, 254).toLowerCase();
  const phone = cleanSingleLine(input.phone, 30);
  const previousContactReference = bookingStage === "booking"
    ? verifyConsultationContinuation(input.continuationToken, { firstName, lastName, email, phone, landingConcept: landingConcept as string | undefined }) : null;
  if (bookingStage === "booking" && !previousContactReference) return { error: "Your saved details could not be verified. Please send your details again." };
  const reason = cleanSingleLine(input.reason, 80);
  if (input.insurer !== undefined && !isInsurerOption(input.insurer)) {
    return { error: "Please choose an insurer from the list, or leave it blank." };
  }
  // Carried with the notes so it reaches the CRM, sheet and staff email together.
  const notes = [input.insurer ? `Insurer: ${input.insurer}` : "", cleanNotes(input.notes)]
    .filter(Boolean)
    .join("\n")
    .slice(0, 1500);
  // Keep the legacy preferred-slot label for flexible /welcome requests.
  // Confirmed appointments use the validated structured date/time above.
  const preferredSlotLabel = cleanSingleLine(input.preferredSlotLabel, 80);
  if (input.preferredSlotLabel !== undefined && !preferredSlotLabel) {
    return { error: "Invalid preferred time." };
  }
  const notesWithSlot = preferredSlotLabel
    ? `Requested time: ${preferredSlotLabel}${notes ? `\n${notes}` : ""}`.slice(0, 1500)
    : notes;
  const source = cleanSingleLine(input.source, 40).replace(/[^a-z0-9_-]/gi, "");
  if (input.source !== undefined && !isConsultationSourceDetail(source)) {
    return { error: "Invalid consultation source." };
  }
  const quizSubmissionToken = input.quizSubmissionToken;
  if (
    quizSubmissionToken !== undefined &&
    !isValidSubmissionToken(quizSubmissionToken)
  ) {
    return { error: "Invalid quiz consultation handoff." };
  }
  const funnelSessionId = cleanSingleLine(input.funnelSessionId, 100);
  if (
    input.funnelSessionId !== undefined &&
    !/^fs-[A-Za-z0-9-]{16,90}$/.test(funnelSessionId)
  ) {
    return { error: "Invalid funnel session." };
  }
  const googleAdsSessionId = cleanSingleLine(input.googleAdsSessionId, 100);
  if (
    input.googleAdsSessionId !== undefined &&
    !googleAdsSessionIdIsValid(googleAdsSessionId)
  ) {
    return { error: "Invalid Google Ads session." };
  }
  const googleAdsJourneyToken = input.googleAdsJourneyToken;
  if (
    googleAdsJourneyToken !== undefined &&
    (typeof googleAdsJourneyToken !== "string" ||
      googleAdsJourneyToken.length < 100 ||
      googleAdsJourneyToken.length > 2_500 ||
      !/^[A-Za-z0-9._-]+$/.test(googleAdsJourneyToken))
  ) {
    return { error: "Invalid Google Ads journey." };
  }
  let attribution: CampaignAttribution | undefined;
  if (input.attribution !== undefined) {
    if (
      !input.attribution ||
      typeof input.attribution !== "object" ||
      Array.isArray(input.attribution) ||
      Object.keys(input.attribution as Record<string, unknown>).some(
        (key) => !["source", "medium", "campaign", "content"].includes(key),
      )
    ) {
      return { error: "Invalid campaign attribution." };
    }
    const cleaned = cleanCampaignAttribution(input.attribution);
    if (Object.keys(cleaned).length > 0) attribution = cleaned;
  }
  const checkpointAttribution = parseCheckpointConsultationAttribution(
    input.checkpointAttribution,
  );
  if (
    input.checkpointAttribution !== undefined &&
    !checkpointAttribution
  ) {
    return { error: "Invalid checkpoint attribution." };
  }
  if (
    checkpointAttribution &&
    source !== CHECKPOINT_CONSULTATION_SOURCE
  ) {
    return { error: "Invalid checkpoint source." };
  }
  const timeOfDay = input.timeOfDay;
  const expectedDays = CONSULTATION_DAYS;

  // A single name is sufficient for a consultation request.
  // The marker also selects the welcome receipt email; it is not stored in the CRM.
  if (!firstName || !validEmail(email)) {
    return { error: "Please provide a valid name and email address." };
  }
  if (!isValidConsultationPhone(phone)) {
    return { error: "Please provide a valid phone number." };
  }
  if (!THERAPY_TYPES.has(reason)) return { error: "Please select a therapy type." };
  if (
    !Array.isArray(input.days) ||
    input.days.length !== expectedDays.length ||
    !input.days.every((day, index) => day === expectedDays[index])
  ) {
    return { error: "Invalid consultation days." };
  }
  if (!isConsultationAvailability(timeOfDay)) {
    return { error: "Please choose a preferred time." };
  }
  if (
    input.consent !== true ||
    input.consentLanguage !== consentText ||
    input.consentVersion !== consentVersion
  ) {
    return { error: "Please provide the consultation coordination consent." };
  }
  if (!hasPrivatePayAcknowledgement(input)) {
    return { error: PRIVATE_PAY_ACKNOWLEDGEMENT_ERROR };
  }
  if (
    typeof input.formStartedAt !== "number" ||
    !Number.isFinite(input.formStartedAt) ||
    input.formStartedAt > Date.now() + 10_000
  ) {
    return { error: "Invalid form timing." };
  }

  return {
    payload: {
      bookingStage: bookingStage as IntakePayload["bookingStage"],
      previousContactReference: previousContactReference || undefined,
      clientSubmissionId: input.clientSubmissionId,
      formStartedAt: input.formStartedAt,
      formVariant: isQuizBooking ? "quiz_calendar" : isWebsiteBooking ? "website" : isWelcomeBooking ? "welcome" : undefined,
      landingConcept: landingConcept as string | undefined,
      pool,
      bookedSlot: bookedSlot || undefined,
      firstName,
      lastName,
      email,
      phone,
      reason,
      preferredTherapist: cleanSingleLine(input.preferredTherapist, 40),
      notes: bookingStage === "contact"
        ? `CONTACT DETAILS RECEIVED — DATE/TIME NOT SELECTED. No appointment is reserved. Follow up to arrange the free 20-minute phone call.\n${landingConcept ? `Landing page: /welcome/${landingConcept}. Preferred therapist: ${selectedTherapist?.name}. Consultation language: ${consultationLanguage}.\n` : ""}${isRequestOnlyTherapist(selectedTherapist?.slug) ? `${selectedTherapist?.name} is by request: check the time with them before confirming it with the client.${usualConsultationHoursText(selectedTherapist?.slug ?? "") ? ` Usually available ${usualConsultationHoursText(selectedTherapist?.slug ?? "")}.` : ""}\n` : ""}${notesWithSlot}`.slice(0, 1500)
        : bookedSlot
        ? `20-minute phone consultation booked through ${isQuizBooking ? "/quiz" : isWebsiteBooking ? "/consultation" : landingConcept ? `/welcome/${landingConcept}` : "/welcome"}: ${bookedSlot.label}${selectedTherapist ? `\nSelected therapist: ${selectedTherapist.name}.${consultationLanguage ? ` Consultation language: ${consultationLanguage}. Page language: ${landingLocale}.` : ""} The client speaks directly with this therapist at the selected time.` : ""}${notes ? `\n${notes}` : ""}`.slice(0, 1500)
        : notesWithSlot || undefined,
      days: [...expectedDays],
      timeOfDay: bookedSlot?.availability || timeOfDay,
      consent: true,
      consentLanguage: consentText,
      consentVersion,
      privatePayAcknowledgementVersion: PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION,
      landingLocale: landingConcept ? landingLocale : undefined,
      consultationLanguage,
      source: source || "direct",
      quizSubmissionToken:
        typeof quizSubmissionToken === "string"
          ? quizSubmissionToken
          : undefined,
      funnelSessionId: funnelSessionId || undefined,
      googleAdsSessionId: googleAdsSessionId || undefined,
      googleAdsJourneyToken:
        typeof googleAdsJourneyToken === "string"
          ? googleAdsJourneyToken
          : undefined,
      attribution,
      checkpointAttribution: checkpointAttribution || undefined,
      website: cleanSingleLine(input.website, 200),
      turnstileToken: typeof input.turnstileToken === "string" ? input.turnstileToken : "",
    },
  };
}

function configured(names: string[]): boolean {
  return names.every((name) => Boolean(process.env[name]));
}

function normalizedPhone(value: string): string {
  return value.replace(/\D/g, "");
}

async function resolveQuizLead(
  payload: IntakePayload,
): Promise<{ lead?: StoredQuizLead; invalid?: boolean; unavailable?: boolean }> {
  if (!payload.quizSubmissionToken) return {};
  try {
    const store = await getQuizLeadStore();
    const lead = await store.findBySubmissionTokenHash(
      hashSubmissionToken(payload.quizSubmissionToken),
    );
    if (!lead) return { invalid: true };
    if (
      lead.email.toLowerCase() !== payload.email.toLowerCase() ||
      normalizedPhone(lead.phone) !== normalizedPhone(payload.phone) ||
      lead.firstName.trim().toLowerCase() !==
        payload.firstName.trim().toLowerCase()
    ) {
      return { invalid: true };
    }
    return { lead };
  } catch (error) {
    console.warn(
      "submit-intake: quiz attribution lookup unavailable",
      error instanceof Error ? error.name : "unknown",
    );
    return { unavailable: true };
  }
}

async function persistConsultationCrmLead(input: {
  payload: IntakePayload;
  referenceId: string;
  preferredTherapistLabel?: string;
  availabilityLabel: string;
  submittedAt: string;
  quizLead?: StoredQuizLead;
  checkpointPlacementId?: string;
  notificationStatus: "pending" | "sent" | "failed";
  googleAdsRequest?: boolean;
}): Promise<ConsultationLeadRecordResult> {
  const checkpointPlacementId =
    input.checkpointPlacementId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      input.checkpointPlacementId,
    )
      ? input.checkpointPlacementId
      : undefined;
  return upsertConsultationLead({
      previousContactReference: input.payload.previousContactReference,
      consultationReferenceId: input.referenceId,
      quizReferenceId: input.quizLead?.referenceId,
      clientSubmissionId: input.payload.clientSubmissionId,
      firstName: input.payload.firstName,
      lastName: input.payload.lastName,
      email: input.payload.email,
      phone: input.payload.phone,
      therapyType: input.payload.reason,
      preferredTherapist: input.preferredTherapistLabel,
      preferredDays: CONSULTATION_DAYS_LABEL,
      preferredTime: input.availabilityLabel,
      coordinationDetails: input.payload.notes,
      consentText: input.payload.consentLanguage,
      consentVersion: input.payload.consentVersion,
      consentedAt: input.submittedAt,
      sourceKind: sourceKindFromDetail(input.payload.source || "direct", {
        googleAds: input.googleAdsRequest,
        quizVerified: Boolean(input.quizLead),
        checkpoint: Boolean(input.payload.checkpointAttribution),
      }),
      sourceDetail: input.payload.source || "direct",
      checkpointCode: input.payload.checkpointAttribution?.checkpointCode,
      checkpointPlacementId,
      checkpointSessionId:
        input.payload.checkpointAttribution?.sessionId,
      // A verified quiz reference already has an immutable origin-session link
      // in the growth store. Passing a browser session here would let a result
      // restored in a later tab replace that authoritative origin. A null RPC
      // value makes the database resolve the session from the quiz reference.
      funnelSessionId: input.googleAdsRequest
        ? undefined
        : input.quizLead
        ? undefined
        : input.payload.funnelSessionId,
      attribution: input.quizLead?.attribution ?? input.payload.attribution,
      notificationStatus: input.notificationStatus,
      submittedAt: input.submittedAt,
  });
}

async function consultationSuccessResponse(input: {
  request: NextRequest;
  payload: IntakePayload;
  referenceId: string;
  submittedAt?: string;
  status?: number;
  body: Record<string, unknown>;
}): Promise<NextResponse> {
  let conversionToken: string | null = null;
  const journey = getVerifiedGoogleAdsJourney(
    input.request,
    input.payload.googleAdsJourneyToken,
  );
  if (
    input.payload.googleAdsSessionId &&
    journey?.sessionId === input.payload.googleAdsSessionId
  ) {
    try {
      conversionToken = await prepareGoogleAdsConsultationConversion({
        sessionId: input.payload.googleAdsSessionId,
        referenceId: input.payload.previousContactReference || input.referenceId,
        submittedAt: input.payload.previousContactReference ? undefined : input.submittedAt,
        journey,
      });
    } catch (error) {
      console.warn(
        `submit-intake: Google Ads journey link pending ${input.referenceId}`,
        error instanceof Error ? error.name : "unknown",
      );
    }
  }
  const response = NextResponse.json(
    {
      ...input.body,
      ...(input.payload.bookedSlot && input.payload.pool?.length === 1 ? { bookedTherapistSlug: input.payload.pool[0] } : {}),
      ...(input.payload.bookingStage === "contact" ? { bookingStage: "contact", continuationToken: createConsultationContinuation(input.payload, input.referenceId) } : {}),
      ...(input.payload.googleAdsSessionId
        ? {
            googleAdsThankYouReady: Boolean(conversionToken),
            ...(conversionToken
              ? { googleAdsConversionReceipt: conversionToken }
              : {}),
          }
        : {}),
    },
    {
      status: input.status ?? 200,
      headers: {
        "Cache-Control": "no-store",
        "Referrer-Policy": "no-referrer",
      },
    },
  );
  return response;
}

async function appendToSheet(values: string[]): Promise<boolean> {
  if (
    !configured([
      "GOOGLE_SERVICE_ACCOUNT_EMAIL",
      "GOOGLE_PRIVATE_KEY",
      "GOOGLE_SHEET_ID",
    ])
  ) {
    console.warn("submit-intake: spreadsheet is not configured");
    return false;
  }

  try {
    const auth = new google.auth.JWT({
      email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      key: (process.env.GOOGLE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
    const sheets = google.sheets({ version: "v4", auth });
    const spreadsheetId = process.env.GOOGLE_SHEET_ID ?? "";
    const existing = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "A1:V1",
    });
    const firstRow = existing.data.values?.[0] ?? [];
    const knownPrefix = HEADER_ROW.slice(
      0,
      Math.min(firstRow.length, HEADER_ROW.length),
    );
    const compatible = knownPrefix.every((header, index) => firstRow[index] === header);
    if (firstRow.length === 0 || firstRow[7] === "Format") {
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: "A1:V1",
        valueInputOption: "RAW",
        requestBody: { values: [HEADER_ROW] },
      });
    } else if (!compatible) {
      throw new Error("incompatible intake worksheet header");
    } else if (firstRow.length < HEADER_ROW.length) {
      // Append new schema columns without rewriting existing operational
      // headings or moving any lead data.
      const firstMissingColumn = String.fromCharCode(65 + firstRow.length);
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${firstMissingColumn}1:V1`,
        valueInputOption: "RAW",
        requestBody: { values: [HEADER_ROW.slice(firstRow.length)] },
      });
    }
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "A:V",
      valueInputOption: "RAW",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values: [values] },
    });
    return true;
  } catch (error) {
    console.warn(
      "submit-intake: spreadsheet append failed",
      error instanceof Error ? error.name : "unknown",
    );
    return false;
  }
}

function createRepairTokenIfNeeded(
  attribution: CheckpointConsultationAttribution | undefined,
  referenceId: string,
  attributionSaved: boolean,
): string | undefined {
  if (!attribution || attributionSaved) return undefined;
  const token = createCheckpointAttributionRepairToken({ attribution, referenceId });
  if (!token) {
    console.error(
      "submit-intake: checkpoint attribution is pending but CHECKPOINT_ATTRIBUTION_REPAIR_SECRET is missing or invalid",
    );
    return undefined;
  }
  return token;
}

function sameCheckpointAttribution(
  left: { checkpointCode: string; sessionId: string } | undefined,
  right: CheckpointConsultationAttribution | undefined,
): boolean {
  if (!left || !right) return !left && !right;
  return (
    left.checkpointCode === right.checkpointCode &&
    left.sessionId === right.sessionId
  );
}

function sameBookedSlot(
  left: { date: string; time: string } | undefined,
  right: QuizConsultationSlot | undefined,
): boolean {
  if (!left || !right) return !left && !right;
  return left.date === right.date && left.time === right.time;
}

export async function POST(request: NextRequest) {
  if (!hasJsonContentType(request)) {
    return badRequest("Content-Type must be application/json.", 415);
  }
  if (!isSameOriginRequest(request)) return badRequest("Invalid request origin.", 403);

  const body = await readBoundedJson(request, MAX_BODY_BYTES);
  if (!body.ok) {
    return badRequest(
      body.reason === "too_large" ? "Request is too large." : "Invalid JSON body.",
      body.reason === "too_large" ? 413 : 400,
    );
  }
  const parsed = parsePayload(body.value);
  if (!parsed.payload) return badRequest(parsed.error || "Invalid request.");
  const payload = parsed.payload;
  const googleAdsJourney = getVerifiedGoogleAdsJourney(
    request,
    payload.googleAdsJourneyToken,
  );
  const googleAdsRequest = Boolean(googleAdsJourney);
  if (
    !googleAdsRequest &&
    (payload.googleAdsSessionId ||
      payload.googleAdsJourneyToken ||
      payload.source === "google_ads")
  ) {
    // A malformed browser hint must never block a legitimate request. Strip
    // every Ads-only claim and save it in the ordinary website stream; only a
    // server-verified proof can enter the isolated Google Ads CRM.
    payload.googleAdsSessionId = undefined;
    payload.googleAdsJourneyToken = undefined;
    if (payload.source === "google_ads") payload.source = "website";
  }
  if (googleAdsRequest) {
    // The signed claim is authoritative. Browser query strings, source fields,
    // and even a stale client session ID cannot choose or alter this channel.
    payload.googleAdsSessionId = googleAdsJourney?.sessionId;
    payload.source = "google_ads";
    payload.attribution = googleAdsJourney?.attribution;
    payload.funnelSessionId = undefined;
    payload.checkpointAttribution = undefined;
  }

  // A filled honeypot receives a believable success but produces no side effects.
  if (payload.website) {
    return NextResponse.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  if (payload.bookingStage && !consultationContinuationConfigured()) return badRequest("Secure booking is temporarily unavailable. Please call us.", 503);
  if (payload.bookingStage && !await contactFirstBookingReady()) return badRequest("The consultation form is being updated. Please refresh and try again or call us.",503);
  const ip = requestIp(request);
  if (isRateLimited(`consultation:${ip}`, 5, 60 * 60 * 1000)) {
    return badRequest("Too many requests. Please try again later or call us.", 429);
  }

  const completedSubmission = getCompletedSubmissionRecord(
    payload.clientSubmissionId,
  );
  // Named appointments always re-check the durable claim's exact therapist pool.
  if (completedSubmission && !payload.bookedSlot) {
    if (
      !sameCheckpointAttribution(
        completedSubmission.checkpointAttribution,
        payload.checkpointAttribution,
      ) || !sameBookedSlot(completedSubmission.bookedSlot, payload.bookedSlot)
    ) {
      return badRequest("Submission identifier is already in use.", 409);
    }
    const checkpoint = await recordCheckpointAttribution(
      payload.checkpointAttribution,
      completedSubmission.referenceId,
    );
    const checkpointAttributionRepairToken = createRepairTokenIfNeeded(
      payload.checkpointAttribution,
      completedSubmission.referenceId,
      checkpoint.saved,
    );
    return consultationSuccessResponse({
      request,
      payload,
      referenceId: completedSubmission.referenceId,
      body: {
        ok: true,
        referenceId: completedSubmission.referenceId,
        duplicate: true,
        checkpointAttributionSaved: payload.checkpointAttribution
          ? checkpoint.saved
          : undefined,
        ...(checkpointAttributionRepairToken
          ? { checkpointAttributionRepairToken }
          : {}),
      },
    });
  }

  const verification = await verifyTurnstile(
    request,
    payload.turnstileToken,
    "consultation_request",
    payload.clientSubmissionId,
  );
  if (!verification.ok) {
    const unavailable = verification.reason !== "invalid";
    return badRequest(
      unavailable
        ? "Secure verification is temporarily unavailable. Please try again."
        : "Secure verification expired or failed. Please try again.",
      unavailable ? 503 : 400,
    );
  }

  const emailKey = createHash("sha256").update(payload.email).digest("hex").slice(0, 24);
  if (isRateLimited(`consultation-email:${emailKey}`, 3, 24 * 60 * 60 * 1000)) {
    return badRequest("Too many requests. Please try again later or call us.", 429);
  }

  if (!configured(["GMAIL_USER", "GMAIL_APP_PASSWORD"])) {
    console.error("submit-intake: email is not configured");
    return badRequest("Submission email is temporarily unavailable.", 503);
  }

  const quizAttribution = await resolveQuizLead(payload);
  if (quizAttribution.unavailable) {
    return badRequest(
      "Your saved quiz details are temporarily unavailable. Please try again shortly.",
      503,
    );
  }
  if (quizAttribution.invalid) {
    return badRequest(
      "Your quiz handoff could not be verified. Please return to your results and try again.",
      400,
    );
  }

  if (payload.formVariant === "quiz_calendar" && quizAttribution.lead) {
    // The saved result, not the browser, is authoritative for contact and routing.
    payload.firstName = quizAttribution.lead.firstName;
    payload.lastName = "";
    payload.email = quizAttribution.lead.email;
    payload.phone = quizAttribution.lead.phone;
    payload.reason = "Not Sure";
    // A chosen clinician must be one of the server-stored matches. The same
    // singleton pool drives validation, live availability and the slot claim.
    const savedMatch = quizAttribution.lead.match;
    const matchedSlugs =
      savedMatch?.status === "match"
        ? [savedMatch.therapistSlug, savedMatch.alternative?.therapistSlug].filter(Boolean)
        : [];
    if (payload.preferredTherapist && payload.preferredTherapist !== "flexible" && !matchedSlugs.includes(payload.preferredTherapist)) {
      return badRequest("Please choose one of your saved therapist matches.", 400);
    }
  }

  let preferredTherapist = payload.preferredTherapist
    ? normalizePreferredTherapist(payload.preferredTherapist)
    : null;
  let preferredTherapistLabel = preferredTherapist
    ? getPreferredTherapistLabel(preferredTherapist)
    : undefined;
  const submittedAt = new Date().toISOString();
  const timestamp = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date());
  const referenceId = `VC-${createHash("sha256")
    .update(`valisen-consultation-v2:${payload.clientSubmissionId}`)
    .digest("hex")
    .slice(0, 24)
    .toUpperCase()}`;
  if (payload.bookedSlot) {
    try {
      const claim = await claimConsultationSlot({
        date: payload.bookedSlot.date,
        time: payload.bookedSlot.time,
        clientSubmissionId: payload.clientSubmissionId,
        consultationReferenceId: referenceId,
        source: payload.formVariant === "quiz_calendar" ? "quiz_calendar" : "welcome",
        pool: payload.pool,
      });
      if (!claim.accepted) {
        return NextResponse.json(
          {
            error:
              claim.reason === "slot_unavailable"
                ? "That consultation time was just booked. Please choose another time."
                : "This booking could not be completed. Please refresh and try again.",
            slotUnavailable: claim.reason === "slot_unavailable",
          },
          {
            status: 409,
            headers: { "Cache-Control": "no-store" },
          },
        );
      }
      const namedBooking = Boolean(payload.landingConcept || ((payload.formVariant === "quiz_calendar" || payload.formVariant === "website") && payload.pool?.length === 1));
      if (namedBooking && claim.capacityTherapistId !== preferredTherapist) {
        throw new Error("Named therapist claim mismatch");
      }
      if (claim.capacityTherapistId && payload.pool?.includes(claim.capacityTherapistId)) {
        const coverage = getPreferredTherapistLabel(claim.capacityTherapistId);
        payload.notes = `${namedBooking ? "Booked therapist" : "Internal calendar coverage"}: ${coverage}. Reserve this therapist's 20-minute capacity in the operational calendar.${namedBooking ? " The client selected this therapist and will speak directly with them at the booked time." : " This is a clinic consultation; the client did not select a particular therapist."}\n${payload.notes || ""}`.slice(0, 1500);
        if (!namedBooking && (payload.formVariant === "website" || payload.formVariant === "quiz_calendar")) {
          payload.preferredTherapist = claim.capacityTherapistId;
          preferredTherapist = claim.capacityTherapistId;
          preferredTherapistLabel = coverage;
          payload.pool = [claim.capacityTherapistId];
        }
      }
      if (completedSubmission && completedSubmission.referenceId === referenceId && sameCheckpointAttribution(completedSubmission.checkpointAttribution, payload.checkpointAttribution)) {
        return consultationSuccessResponse({ request, payload, referenceId, body: { ok: true, referenceId, duplicate: true } });
      }
    } catch (error) {
      console.error(
        `submit-intake: slot claim failed ${referenceId}`,
        error instanceof Error ? error.name : "unknown",
      );
      return badRequest(
        "Live calendar availability is temporarily unavailable. Please try again.",
        503,
      );
    }
  }
  const durationSeconds = Math.max(
    0,
    Math.round((Date.now() - payload.formStartedAt) / 1000),
  );
  if (payload.previousContactReference) payload.notes = `FOLLOW-UP BOOKING FOR CONTACT REQUEST: ${payload.previousContactReference}\n${payload.notes || ""}`.slice(0, 1500);
  const availabilityLabel = payload.bookingStage === "contact" ? "Time not selected — follow up to arrange consultation" : payload.bookedSlot?.label ||
    CONSULTATION_AVAILABILITY_WINDOWS[payload.timeOfDay].submissionLabel;
  const checkpoint = await recordCheckpointAttribution(
    payload.checkpointAttribution,
    referenceId,
  );
  const checkpointAttributionRepairToken = createRepairTokenIfNeeded(
    payload.checkpointAttribution,
    referenceId,
    checkpoint.saved,
  );
  let crmLead: ConsultationLeadRecordResult;
  try {
    crmLead = await persistConsultationCrmLead({
      payload,
      referenceId,
      preferredTherapistLabel,
      availabilityLabel,
      submittedAt,
      quizLead: quizAttribution.lead,
      checkpointPlacementId: checkpoint.placementId,
      notificationStatus: "pending",
      googleAdsRequest,
    });
    if (payload.bookedSlot) {
      await markConsultationSlotBooked(referenceId);
    }
  } catch (error) {
    console.error(
      `submit-intake: authoritative CRM persistence failed ${referenceId}`,
      error instanceof Error ? error.name : "unknown",
    );
    return badRequest(
      "We couldn't securely save your request. Please try again or call us.",
      503,
    );
  }
  let notificationClaim;
  try {
    notificationClaim = await claimConsultationNotification(
      crmLead.leadId,
      referenceId,
    );
  } catch (error) {
    console.error(
      `submit-intake: notification claim failed ${referenceId}`,
      error instanceof Error ? error.name : "unknown",
    );
    return badRequest(
      "Your request was saved, but secure notification is temporarily delayed. Please try again.",
      503,
    );
  }
  if (
    !notificationClaim.accepted ||
    (!notificationClaim.claimed && !notificationClaim.alreadySent &&
      notificationClaim.reason !== "lease_active")
  ) {
    return badRequest(
      "Your request was saved, but secure notification is temporarily delayed. Please try again.",
      503,
    );
  }
  if (!notificationClaim.claimed) {
    // Another serverless invocation is delivering this exact request, or a
    // prior invocation already completed it. The durable CRM row is the work
    // queue, so this remains a successful, idempotent visitor submission.
    markSubmissionCompleted(
      payload.clientSubmissionId,
      referenceId,
      Date.now(),
      payload.checkpointAttribution
        ? {
            checkpointCode: payload.checkpointAttribution.checkpointCode,
            sessionId: payload.checkpointAttribution.sessionId,
          }
        : undefined,
      payload.bookedSlot
        ? { date: payload.bookedSlot.date, time: payload.bookedSlot.time }
        : undefined,
    );
    return consultationSuccessResponse({
      request,
      payload,
      referenceId,
      submittedAt,
      body: {
        ok: true,
        referenceId,
        duplicate: true,
        pending: !notificationClaim.alreadySent,
        savedToSheet: false,
        crmSaved: true,
        checkpointAttributionSaved: payload.checkpointAttribution
          ? checkpoint.saved
          : undefined,
        ...(checkpointAttributionRepairToken
          ? { checkpointAttributionRepairToken }
          : {}),
      },
      status: notificationClaim.alreadySent ? 200 : 202,
    });
  }
  const notificationClaimToken = notificationClaim.claimToken;
  if (!notificationClaimToken) {
    return badRequest(
      "Your request was saved, but secure notification is temporarily delayed. Please try again.",
      503,
    );
  }
  // Gmail app passwords are often copied as four space-separated groups.
  const sender = process.env.GMAIL_USER!.trim();
  const gmailTransport = (port: 465 | 587) => nodemailer.createTransport({
    host: "smtp.gmail.com",
    port,
    secure: port === 465,
    requireTLS: true,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 10000,
    auth: { user: sender, pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s/g, "") },
    tls: ALLOW_SELF_SIGNED_SMTP_CERT ? { rejectUnauthorized: false } : undefined,
  });
  let transporter = gmailTransport(465);
  function smtpStatus(error: unknown) {
    const e = (error ?? {}) as { code?: string; responseCode?: number; command?: string };
    const code = typeof e.code === "string" && /^E[A-Z0-9_]{1,24}$/.test(e.code) ? e.code : "UNKNOWN";
    const status = typeof e.responseCode === "number" ? e.responseCode : 0;
    const beforeDelivery = e.command === "CONN" &&
      ["ETIMEDOUT", "ECONNECTION", "ESOCKET", "ECONNREFUSED", "ECONNRESET"].includes(code);
    return { code, status, retry: beforeDelivery || (status >= 400 && status < 500) };
  }

  const clinicEmailBody = `${payload.bookingStage === "contact" ? "CONTACT DETAILS RECEIVED — NOT YET BOOKED" : payload.previousContactReference ? "FOLLOW-UP — CONSULTATION NOW BOOKED" : "New consultation request"} received at ${timestamp}.
${payload.previousContactReference ? `Original contact reference: ${payload.previousContactReference}\nThis confirms the time for the earlier contact request; it is the same lead.` : ""}

Reference:               ${referenceId}
Name:                    ${payload.firstName} ${payload.lastName}
Email:                   ${payload.email}
Phone:                   ${payload.phone}
Therapy type:            ${payload.reason}
Preferred therapist:     ${preferredTherapistLabel || "Not provided"}
Preferred days:          ${CONSULTATION_DAYS_LABEL}
Preferred time:          ${availabilityLabel} (Toronto time)
CTA source:              ${payload.source || "direct"}
${payload.checkpointAttribution ? `Mental Battery checkpoint: ${payload.checkpointAttribution.checkpointCode}\nCheckpoint session:       ${payload.checkpointAttribution.sessionId}` : ""}
Additional notes:        ${payload.notes || "None"}

CONSULTATION COORDINATION CONSENT
Recorded: Yes
Version: ${payload.consentVersion}
Language: ${payload.consentLanguage}

PRIVATE PSYCHOTHERAPY FEE ACKNOWLEDGEMENT (NOT OHIP)
Recorded: Yes
Version: ${payload.privatePayAcknowledgementVersion}
Language: ${PRIVATE_PAY_ACKNOWLEDGEMENT}

${payload.bookedSlot ? "OFFICIAL CONSULTATION BOOKING: This date and time is confirmed, and capacity has been reserved in the shared website calendar. Add the 20-minute call to the clinic's operational calendar using the internal coverage note above. Other eligible therapists may still be available at the same time." : "This is a consultation request, not a confirmed appointment. Please coordinate and confirm directly with the client."}`;

  try {
    const clinicMessage = {
      from: `"Valisen Mental Health" <${sender}>`,
      to: CLINIC_EMAIL,
      subject: payload.bookedSlot
        ? `${payload.previousContactReference ? "FOLLOW-UP BOOKED" : "ACTION REQUIRED: Consultation Booked"} - ${payload.bookedSlot.label} - ${payload.firstName} ${payload.lastName}`.trim()
        : payload.bookingStage === "contact" ? `DETAILS RECEIVED — TIME NOT SELECTED - ${payload.firstName} ${payload.lastName}`.trim()
        : `Consultation Request - ${payload.firstName} ${payload.lastName}`,
      text: clinicEmailBody,
      messageId: `<consultation-${payload.clientSubmissionId}@valisenmentalhealth.com>`,
      ...(payload.bookedSlot
        ? {
            priority: "high" as const,
            headers: { Importance: "high", "X-Priority": "1" },
          }
        : {}),
    };
    try {
      await transporter.sendMail(clinicMessage);
    } catch (firstError) {
      // Never resend after an ambiguous DATA timeout. Keep the same claim
      // and Message-ID on a connection failure or explicit temporary rejection.
      const failure = smtpStatus(firstError);
      if (!failure.retry) throw firstError;
      console.warn("submit-intake: retrying clinic SMTP", failure.code, failure.status);
      transporter = gmailTransport(587);
      await transporter.sendMail(clinicMessage);
    }
  } catch (error) {
    await completeConsultationNotificationClaim(
      crmLead.leadId,
      referenceId,
      notificationClaimToken,
      "failed",
    ).catch(
      () => undefined,
    );
    console.error(
      `submit-intake: clinic notification failed ${referenceId}`,
      smtpStatus(error),
    );
    return badRequest("Your details were saved, but we couldn't notify our team. Please call 613-707-0333 to confirm your request.", 503);
  }

  if (payload.formVariant === "welcome" || payload.formVariant === "website" || payload.bookedSlot) {
    // Only the durable notification-claim owner sends the visitor receipt.
    // Keep intake successful if SMTP fails after the clinic has been notified.
    const bookedTherapist = payload.pool?.length === 1 ? getTherapistBySlug(payload.pool[0]) : null;
    const confirmation = payload.bookingStage === "contact" ? buildConsultationContactEmail(payload.firstName, referenceId, payload.landingLocale,Boolean(payload.landingConcept || payload.formVariant === "website")) : payload.bookedSlot && payload.landingConcept && preferredTherapistLabel && payload.consultationLanguage
      ? buildNamedConsultationEmail({ firstName: payload.firstName, therapistName: preferredTherapistLabel, slot: payload.bookedSlot, language: payload.consultationLanguage, locale: payload.landingLocale || "en", referenceId })
      : payload.bookedSlot ? buildQuizConsultationBookingEmail(payload.firstName, payload.bookedSlot, bookedTherapist?.name) : buildConsultationConfirmationEmail({
      firstName: payload.firstName,
      referenceId,
    });
    try {
      await transporter.sendMail({
        from: `"Valisen Mental Health" <${sender}>`,
        to: payload.email,
        replyTo: CLINIC_EMAIL,
        ...confirmation,
        messageId: `<consultation-visitor-${payload.clientSubmissionId}@valisenmentalhealth.com>`,
      });
    } catch (error) {
      console.warn(
        `submit-intake: visitor confirmation failed ${referenceId}`,
        error instanceof Error ? error.name : "unknown",
      );
    }
  }

  if (preferredTherapist && isSpecificTherapistSlug(preferredTherapist)) {
    const therapistEmail = THERAPIST_EMAILS[preferredTherapist];
    if (therapistEmail) {
      try {
        await transporter.sendMail({
          from: `"Valisen Mental Health" <${sender}>`,
          to: therapistEmail,
          subject: `${payload.bookingStage === "contact" ? "Valisen details received — time not selected" : payload.previousContactReference ? "Valisen follow-up consultation booked" : "New Valisen Consultation Request"} - ${referenceId}`,
          text: `${clinicEmailBody}\n\nPlease follow Valisen's intake process before discussing clinical details.`,
          messageId: `<consultation-therapist-${payload.clientSubmissionId}@valisenmentalhealth.com>`,
        });
      } catch (error) {
        console.warn(
          `submit-intake: therapist notification failed ${referenceId}`,
          error instanceof Error ? error.name : "unknown",
        );
      }
    }
  }

  await completeConsultationNotificationClaim(
    crmLead.leadId,
    referenceId,
    notificationClaimToken,
    "sent",
  ).then(
    (completion) => {
      if (!completion.accepted || completion.staleClaim) {
        console.warn(
          `submit-intake: notification claim became stale ${referenceId}`,
        );
      }
    },
    (error) => {
      // The lead itself is already durable and visible. A pending notification
      // marker is safer than failing a request after the clinic email was sent.
      console.warn(
        `submit-intake: notification marker pending ${referenceId}`,
        error instanceof Error ? error.name : "unknown",
      );
    },
  );

  const savedToSheet = await appendToSheet([
    timestamp,
    payload.firstName,
    payload.lastName,
    payload.email,
    payload.phone,
    "",
    payload.reason,
    preferredTherapistLabel || "",
    "Consented",
    CONSULTATION_DAYS.join(", "),
    availabilityLabel,
    payload.notes || "",
    referenceId,
    payload.consentVersion,
    payload.consentLanguage,
    payload.source || "direct",
    "Turnstile verified",
    String(durationSeconds),
    payload.checkpointAttribution?.checkpointCode || "",
    checkpoint.placementId,
    payload.checkpointAttribution?.sessionId || "",
    payload.checkpointAttribution
      ? checkpoint.saved
        ? "Attributed"
        : "Attribution pending"
      : "Not applicable",
  ]);

  markSubmissionCompleted(
    payload.clientSubmissionId,
    referenceId,
    Date.now(),
    payload.checkpointAttribution
      ? {
          checkpointCode: payload.checkpointAttribution.checkpointCode,
          sessionId: payload.checkpointAttribution.sessionId,
        }
      : undefined,
    payload.bookedSlot
      ? { date: payload.bookedSlot.date, time: payload.bookedSlot.time }
      : undefined,
  );
  return consultationSuccessResponse({
    request,
    payload,
    referenceId,
    submittedAt,
    body: {
      ok: true,
      referenceId,
      savedToSheet,
      crmSaved: true,
      checkpointAttributionSaved: payload.checkpointAttribution
        ? checkpoint.saved
        : undefined,
      ...(checkpointAttributionRepairToken
        ? { checkpointAttributionRepairToken }
        : {}),
    },
  });
}
