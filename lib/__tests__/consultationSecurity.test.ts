import { NextRequest } from "next/server";
import { PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION } from "@/lib/privatePayAcknowledgement";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const persistCheckpointConsultation = vi.hoisted(() => vi.fn());
vi.mock("@/lib/server/contactFirstReadiness",()=>({contactFirstBookingReady:vi.fn(async()=>true)}));
const flowMocks = vi.hoisted(() => ({
  claimConsultationNotification: vi.fn(),
  claimConsultationSlot: vi.fn(),
  completeConsultationNotificationClaim: vi.fn(),
  findBySubmissionTokenHash: vi.fn(),
  sendMail: vi.fn(),
  linkGoogleAdsConsultation: vi.fn(),
  markConsultationSlotBooked: vi.fn(),
  upsertConsultationLead: vi.fn(),
  verifyTurnstile: vi.fn(),
}));

vi.mock("@/lib/server/checkpointRepository", () => ({
  persistCheckpointConsultation,
}));

vi.mock("@/lib/server/turnstile", () => ({
  verifyTurnstile: flowMocks.verifyTurnstile,
}));

vi.mock("@/lib/server/quizLeadStore", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/server/quizLeadStore")>();
  return {
    ...actual,
    getQuizLeadStore: vi.fn(async () => ({
      findBySubmissionTokenHash: flowMocks.findBySubmissionTokenHash,
    })),
  };
});

vi.mock("@/lib/server/growthRepository", () => ({
  claimConsultationNotification: flowMocks.claimConsultationNotification,
  completeConsultationNotificationClaim:
    flowMocks.completeConsultationNotificationClaim,
  upsertConsultationLead: flowMocks.upsertConsultationLead,
}));

vi.mock("@/lib/server/googleAdsRepository", () => ({
  linkGoogleAdsConsultation: flowMocks.linkGoogleAdsConsultation,
}));

vi.mock("@/lib/server/consultationBookingRepository", () => ({
  claimConsultationSlot: flowMocks.claimConsultationSlot,
  markConsultationSlotBooked: flowMocks.markConsultationSlotBooked,
}));

vi.mock("nodemailer", () => ({
  default: {
    createTransport: vi.fn(() => ({ sendMail: flowMocks.sendMail })),
  },
}));

import { POST } from "@/app/api/submit-intake/route";
import {
  markSubmissionCompleted,
  resetRateLimitState,
} from "@/lib/server/rateLimit";
import {
  recordCheckpointAttribution,
  verifyCheckpointAttributionRepairToken,
} from "@/lib/server/checkpointAttributionRepair";
import { createGoogleAdsJourney } from "@/lib/server/googleAdsJourneySession";
import { QUIZ_BOOKING_CONSENT_TEXT, QUIZ_BOOKING_CONSENT_VERSION } from "@/lib/quizConsultation";
import { LANDING_BOOKING_CONSENT, LANDING_BOOKING_CONSENT_VERSION } from "@/lib/paidSearchLocale";

const consentLanguage =
  "I consent to Valisen Mental Health using the name, email address, and phone number I have provided to contact me regarding my consultation request and to coordinate a consultation within my preferred availability.";

function payload(overrides: Record<string, unknown> = {}) {
  return {
    clientSubmissionId: "11111111-1111-4111-8111-111111111111",
    formStartedAt: Date.now() - 5_000,
    firstName: "Alex",
    lastName: "Test",
    email: "alex@example.com",
    phone: "416-555-0100",
    reason: "Individual Therapy",
    preferredTherapist: "flexible",
    days: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ],
    timeOfDay: "morning",
    consent: true,
    consentLanguage,
    consentVersion: "consultation-coordination-v1",
    privatePayAcknowledged: true,
    privatePayAcknowledgementVersion: PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION,
    source: "website",
    website: "",
    turnstileToken: "test-token",
    ...overrides,
  };
}

function request(body: unknown, origin = "https://valisenmentalhealth.com") {
  return new NextRequest("https://valisenmentalhealth.com/api/submit-intake", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(body),
  });
}

function googleAdsProof() {
  const proof = createGoogleAdsJourney({
    landingPath: "/welcome",
    search:
      "?utm_source=google&utm_medium=cpc&utm_campaign=trusted_campaign&utm_content=creative_7&gclid=abcdef123",
  });
  if (!proof) throw new Error("Google Ads journey proof was not created");
  return proof;
}

beforeEach(() => {
  resetRateLimitState();
  persistCheckpointConsultation.mockReset();
  flowMocks.findBySubmissionTokenHash.mockReset().mockResolvedValue(null);
  flowMocks.sendMail.mockReset().mockResolvedValue({ messageId: "test-message" });
  flowMocks.linkGoogleAdsConsultation.mockReset().mockImplementation(
    async (input: { sessionId: string; referenceId: string }) => ({
      accepted: true,
      linked: true,
      sessionId: input.sessionId,
      referenceId: input.referenceId,
    }),
  );
  flowMocks.claimConsultationNotification.mockReset().mockResolvedValue({
    accepted: true,
    claimed: true,
    reason: "claimed",
    alreadySent: false,
    claimToken: "22222222-2222-4222-8222-222222222222",
    leadId: "a2523126-9328-4ab8-9f20-f29837bcbcd2",
    requestReference: "VC-1111111111",
    requestNotificationStatus: "sending",
    attemptCount: 1,
    rowVersion: 1,
  });
  flowMocks.claimConsultationSlot.mockReset().mockImplementation(async (input: { pool?: string[] }) => ({
    accepted: true, replayed: false,
    ...(input.pool?.length === 1 ? { capacityTherapistId: input.pool[0] } : {}),
  }));
  flowMocks.markConsultationSlotBooked.mockReset().mockResolvedValue(undefined);
  flowMocks.completeConsultationNotificationClaim.mockReset().mockResolvedValue({
    accepted: true,
    staleClaim: false,
    leadId: "a2523126-9328-4ab8-9f20-f29837bcbcd2",
    requestReference: "VC-1111111111",
    requestNotificationStatus: "sent",
    rowVersion: 2,
  });
  flowMocks.upsertConsultationLead.mockReset().mockResolvedValue({
    accepted: true,
    created: true,
    leadId: "a2523126-9328-4ab8-9f20-f29837bcbcd2",
    referenceId: "VC-1111111111",
    consultationReferenceId: "VC-1111111111",
    quizReferenceId: "VQ-CROSSFLOW1",
    rowVersion: 1,
  });
  flowMocks.verifyTurnstile.mockReset().mockResolvedValue({ ok: true });
  process.env.GMAIL_USER = "sender@example.com";
  process.env.GMAIL_APP_PASSWORD = "test-password";
  process.env.GOOGLE_ADS_CONVERSION_SECRET =
    "consultation-google-ads-test-secret-longer-than-thirty-two-bytes";
  delete process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  delete process.env.GOOGLE_PRIVATE_KEY;
  delete process.env.GOOGLE_SHEET_ID;
});

afterEach(() => {
  vi.useRealTimers();
  delete process.env.GOOGLE_ADS_CONVERSION_SECRET;
});

describe("consultation submission boundary", () => {
  it("saves and emails details before any slot is selected, then emails a linked booking", async () => {
    flowMocks.claimConsultationSlot.mockResolvedValue({ accepted:true,capacityTherapistId:"dayong-quan" });
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-10-09T15:00:00Z"));
    const contact = payload({ formVariant:"welcome", bookingStage:"contact", lastName:"", landingConcept:"mandarin", landingLocale:"zh-Hans", preferredTherapist:"dayong-quan", consultationLanguage:"Mandarin", consentLanguage:LANDING_BOOKING_CONSENT["zh-Hans"], consentVersion:LANDING_BOOKING_CONSENT_VERSION, timeOfDay:"flexible" });
    const first = await POST(request(contact));
    expect(first.status).toBe(200);
    const saved = await first.json();
    expect(saved.continuationToken).toEqual(expect.any(String));
    expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
    expect(flowMocks.markConsultationSlotBooked).not.toHaveBeenCalled();
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ preferredTime:expect.stringContaining("Time not selected"), coordinationDetails:expect.stringContaining("CONTACT DETAILS RECEIVED") }));
    expect(flowMocks.sendMail.mock.calls[0][0].subject).toContain("TIME NOT SELECTED");
    expect(flowMocks.sendMail.mock.calls[1][0].html).toContain('lang="zh-Hans"');
    const followup = await POST(request({ ...contact, clientSubmissionId:"22222222-2222-4222-8222-222222222222", bookingStage:"booking", continuationToken:saved.continuationToken, consultationDate:"2026-10-16", consultationTime:"10:40 AM", timeOfDay:"morning" }));
    expect(followup.status).toBe(200);
    expect(flowMocks.upsertConsultationLead).toHaveBeenLastCalledWith(expect.objectContaining({ previousContactReference:saved.referenceId }));
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledTimes(1);
    expect(flowMocks.markConsultationSlotBooked).toHaveBeenCalledTimes(1);
    const clinic = flowMocks.sendMail.mock.calls.map(([mail])=>mail).filter(mail=>mail.to === "info@valisenmentalhealth.com");
    expect(clinic).toHaveLength(2); expect(clinic[1].subject).toContain("FOLLOW-UP BOOKED"); expect(clinic[1].text).toContain(saved.referenceId); expect(clinic[1].messageId).not.toBe(clinic[0].messageId);
    const replay = await POST(request(contact)); expect(replay.status).toBe(200); expect((await replay.json()).continuationToken).toEqual(expect.any(String)); expect(flowMocks.sendMail.mock.calls.filter(([mail])=>mail.to === "info@valisenmentalhealth.com")).toHaveLength(2);
  });
  it("rejects a changed contact identity or unsigned calendar follow-up", async () => {
    const contact = payload({ formVariant:"welcome", bookingStage:"contact", timeOfDay:"flexible" });
    const saved = await (await POST(request(contact))).json(); flowMocks.claimConsultationSlot.mockClear();
    for (const overrides of [{ continuationToken:"forged" }, { email:"another@example.com" }]) {
      const next = await POST(request({ ...contact, clientSubmissionId:"22222222-2222-4222-8222-222222222222", bookingStage:"booking", continuationToken:saved.continuationToken, consultationDate:"2026-10-13", consultationTime:"10:40 AM", ...overrides }));
      expect(next.status).toBe(400);
    }
    expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
  });
  it("returns no contact success when clinic delivery fails and retains the durable request for retry", async () => {
    flowMocks.sendMail.mockRejectedValueOnce(new Error("SMTP unavailable"));
    const response = await POST(request(payload({ formVariant:"welcome", bookingStage:"contact", timeOfDay:"flexible" })));
    expect(response.status).toBe(503); expect(await response.json()).not.toHaveProperty("continuationToken");
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalled(); expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
    expect(flowMocks.completeConsultationNotificationClaim).toHaveBeenCalledWith(expect.any(String),expect.any(String),expect.any(String),"failed");
  });
  it.each([
    ["ryann-simpson", "2026-09-08", "5:00 PM", "Ryann Simpson"],
    ["tim-kahtava", "2026-09-08", "10:00 AM", "Tim Kahtava"],
    ["dayong-quan", "2026-09-11", "9:00 AM", "Dayong Quan"],
  ])("saves a one-name website request before optional booking with %s", async (slug, date, time, name) => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-09-07T15:00:00Z"));
    const contact = payload({ formVariant: "website", bookingStage: "contact", firstName: "Alex", lastName: "", preferredTherapist: slug, timeOfDay: "flexible", source: "website" });
    const first = await POST(request(contact));
    expect(first.status).toBe(200);
    const saved = await first.json(); expect(saved.continuationToken).toEqual(expect.any(String));
    expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
    expect(flowMocks.markConsultationSlotBooked).not.toHaveBeenCalled();
    const contactMail = flowMocks.sendMail.mock.calls.map(([mail]) => mail).find(mail => mail.to === "alex@example.com");
    expect(contactMail.text).toContain("within 24 hours");
    expect(contactMail.text).toContain("have not been booked");
    const booking = { ...contact, clientSubmissionId: "booking-" + saved.referenceId.slice(3), bookingStage: "booking", continuationToken: saved.continuationToken, consultationDate: date, consultationTime: time };
    const response = await POST(request(booking)); expect(response.status).toBe(200);
    expect((await response.json()).bookedTherapistSlug).toBe(slug);
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({ pool: [slug], date, time }));
    expect(flowMocks.upsertConsultationLead).toHaveBeenLastCalledWith(expect.objectContaining({ previousContactReference: saved.referenceId, firstName: "Alex", lastName: "", preferredTherapist: name }));
    expect(flowMocks.markConsultationSlotBooked).toHaveBeenCalledOnce();
    const messages = flowMocks.sendMail.mock.calls.map(([mail]) => mail);
    expect(messages.filter(mail => mail.to === "info@valisenmentalhealth.com")).toHaveLength(2);
    expect(messages.filter(mail => mail.to === "alex@example.com").at(-1).text).toContain(name);
    const before = flowMocks.sendMail.mock.calls.length;
    await POST(request(booking)); await POST(request(contact));
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(before);
  });

  it("passes the insurer and the insurance-page source to staff, and refuses anything off the list", async () => {
    const contact = payload({ formVariant: "website", bookingStage: "contact", timeOfDay: "flexible", source: "insurance", insurer: "Canada Life", notes: "Evenings please" });
    expect((await POST(request(contact))).status).toBe(200);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({
      sourceKind: "website", sourceDetail: "insurance",
      coordinationDetails: expect.stringContaining("Insurer: Canada Life\nEvenings please"),
    }));
    const clinic = flowMocks.sendMail.mock.calls.map(([mail]) => mail).find((mail) => mail.to === "info@valisenmentalhealth.com");
    expect(clinic.text).toContain("Insurer: Canada Life");
    const refused = await POST(request({ ...contact, clientSubmissionId: "33333333-3333-4333-8333-333333333333", insurer: "Policy 12345" }));
    expect(refused.status).toBe(400);
  });

  it.each([
    ["meryem-ibrahim", "Meryem Ibrahim", "2026-09-08"],
    ["salima-chehardine", "Salima Chehardine", "2026-09-11"],
    ["rachel-chen", "Rachel Chen", "2026-09-11"],
  ])("takes a request for %s but never confirms a time with her online", async (slug, name, date) => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-09-07T15:00:00Z"));
    const contact = payload({ formVariant: "website", bookingStage: "contact", lastName: "", preferredTherapist: slug, timeOfDay: "flexible", preferredSlotLabel: "Weekday evenings" });
    const response = await POST(request(contact)); expect(response.status).toBe(200);
    const saved = await response.json();
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ preferredTherapist: name }));
    const clinic = flowMocks.sendMail.mock.calls.find(([mail]) => mail.to === "info@valisenmentalhealth.com")?.[0];
    expect(clinic?.text).toContain(name); expect(clinic?.text).toContain("Requested time: Weekday evenings"); expect(clinic?.text).toContain("check the time with them before confirming");
    const booking = await POST(request({ ...contact, preferredSlotLabel: undefined, clientSubmissionId: "booking-" + saved.referenceId.slice(3), bookingStage: "booking", continuationToken: saved.continuationToken, consultationDate: date, consultationTime: "9:20 AM" }));
    expect(booking.status).toBe(400);
    const match = { status: "match", therapistSlug: slug };
    const quiz = quizBooking({ preferredTherapist: slug, consultationDate: date });
    flowMocks.findBySubmissionTokenHash.mockResolvedValue({ referenceId: "VQ-CALENDAR1", firstName: "Alex", email: "alex@example.com", phone: "416-555-0100", attribution: {}, match });
    expect((await POST(request(quiz))).status).toBe(400);
    expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
    expect(flowMocks.markConsultationSlotBooked).not.toHaveBeenCalled();
  });

  it("assigns a flexible website booking from the full pool and preserves its therapist on retries", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-09-07T15:00:00Z"));
    const contact = payload({ formVariant: "website", bookingStage: "contact", lastName: "", preferredTherapist: "flexible", timeOfDay: "flexible" });
    const saved = await (await POST(request(contact))).json();
    flowMocks.claimConsultationSlot.mockResolvedValue({ accepted: true, capacityTherapistId: "dayong-quan" });
    const booking = { ...contact, clientSubmissionId: "booking-" + saved.referenceId.slice(3), bookingStage: "booking", continuationToken: saved.continuationToken, consultationDate: "2026-09-11", consultationTime: "9:20 AM" };
    const response = await POST(request(booking)); expect(response.status).toBe(200);
    expect((await response.json()).bookedTherapistSlug).toBe("dayong-quan");
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({ pool: ["ryann-simpson", "tim-kahtava", "dayong-quan"] }));
    expect(flowMocks.upsertConsultationLead).toHaveBeenLastCalledWith(expect.objectContaining({ previousContactReference: saved.referenceId, preferredTherapist: "Dayong Quan" }));
    expect(flowMocks.sendMail.mock.calls.findLast(([mail]) => mail.to === "alex@example.com")?.[0].text).toContain("Dayong Quan");
    const mailCount = flowMocks.sendMail.mock.calls.length;
    const replay = await POST(request(booking)); expect(replay.status).toBe(200);
    expect((await replay.json()).bookedTherapistSlug).toBe("dayong-quan");
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(mailCount);
  });

  it("retains a website request when the optional slot is taken", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-09-07T15:00:00Z"));
    const contact = payload({ formVariant: "website", bookingStage: "contact", lastName: "", preferredTherapist: "dayong-quan", timeOfDay: "flexible" });
    const saved = await (await POST(request(contact))).json();
    flowMocks.claimConsultationSlot.mockResolvedValue({ accepted: false, reason: "slot_unavailable" });
    const response = await POST(request({ ...contact, clientSubmissionId: "booking-" + saved.referenceId.slice(3), bookingStage: "booking", continuationToken: saved.continuationToken, consultationDate: "2026-09-11", consultationTime: "9:20 AM" }));
    expect(response.status).toBe(409);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledTimes(1);
    expect(flowMocks.markConsultationSlotBooked).not.toHaveBeenCalled();
    expect(flowMocks.sendMail.mock.calls.filter(([mail]) => mail.to === "info@valisenmentalhealth.com")).toHaveLength(1);
  });

  function landingBooking(overrides: Record<string, unknown> = {}) {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-09-07T15:00:00Z"));
    return payload({ formVariant: "welcome", landingConcept: "mandarin", landingLocale: "zh-Hans", preferredTherapist: "dayong-quan", consultationLanguage: "Mandarin", source: "paid_search_landing", consultationDate: "2026-09-11", consultationTime: "9:20 AM", consentLanguage: LANDING_BOOKING_CONSENT["zh-Hans"], consentVersion: LANDING_BOOKING_CONSENT_VERSION, ...overrides });
  }
  it("books the selected language-page therapist and stores the actual translated consent", async () => {
    flowMocks.claimConsultationSlot.mockResolvedValue({ accepted: true, capacityTherapistId: "dayong-quan" });
    const response = await POST(request(landingBooking()));
    expect(response.status).toBe(200);
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({ pool: ["dayong-quan"], time: "9:20 AM" }));
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ consentText: LANDING_BOOKING_CONSENT["zh-Hans"], consentVersion: LANDING_BOOKING_CONSENT_VERSION }));
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ coordinationDetails: expect.stringContaining("Booked therapist: Dayong Quan") }));
    expect(flowMocks.sendMail.mock.calls[0][0].text).toContain("Booked therapist: Dayong Quan");
    expect(flowMocks.sendMail.mock.calls[1][0].html).toContain('lang="zh-Hans"');
    expect(await response.json()).not.toHaveProperty("capacityTherapistId");
  });
  it.each([["arabic", "ar"], ["muslim-therapy", "en"], ["female-muslim-therapist", "en"], ["muslim-marriage", "en"]] as const)("takes a request for Meryem on %s without reserving a time", async (landingConcept, landingLocale) => {
    const details = { landingConcept, landingLocale, preferredTherapist: "meryem-ibrahim", consultationLanguage: "Arabic", consentLanguage: LANDING_BOOKING_CONSENT[landingLocale],
      reason: landingConcept === "muslim-marriage" ? "Couples Therapy" : "Not Sure" };
    const contact = landingBooking({ ...details, bookingStage: "contact", consultationDate: undefined, consultationTime: undefined, timeOfDay: "flexible" });
    const response = await POST(request(contact)); expect(response.status).toBe(200);
    const saved = await response.json();
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ preferredTherapist: "Meryem Ibrahim", preferredTime: expect.stringContaining("Time not selected") }));
    expect(flowMocks.sendMail.mock.calls[0][0].text).toContain("Arabic");
    if (landingLocale === "ar") expect(flowMocks.sendMail.mock.calls[1][0].html).toContain('dir="rtl"');
    const booking = await POST(request({ ...contact, bookingStage: "booking", clientSubmissionId: "22222222-2222-4222-8222-222222222222", continuationToken: saved.continuationToken, consultationDate: "2026-09-08", consultationTime: "9:20 AM" }));
    expect(booking.status).toBe(400);
    expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
  });
  it.each(["muslim-therapy", "female-muslim-therapist", "muslim-marriage"])("rejects a different therapist on %s before booking", async (landingConcept) => {
    const response = await POST(request(landingBooking({ landingConcept, landingLocale: "en", consultationLanguage: "English", consentLanguage: LANDING_BOOKING_CONSENT.en, preferredTherapist: "dayong-quan" })));
    expect(response.status).toBe(400);
    expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
  });
  it("books Ryann for OCD using only her capacity", async () => {
    flowMocks.claimConsultationSlot.mockResolvedValue({ accepted: true, capacityTherapistId: "ryann-simpson" });
    const response = await POST(request(landingBooking({ landingConcept: "ocd", landingLocale: "en", preferredTherapist: "ryann-simpson", consultationLanguage: "English", consultationDate: "2026-09-08", consultationTime: "5:00 PM", consentLanguage: LANDING_BOOKING_CONSENT.en })));
    expect(response.status).toBe(200);
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({ pool: ["ryann-simpson"] }));
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ preferredTherapist: "Ryann Simpson" }));
    expect(flowMocks.sendMail.mock.calls[1][0].text).toContain("Ryann Simpson will call");
  });
  it("preserves Mandarin consultation language when the page is read in English", async () => {
    flowMocks.claimConsultationSlot.mockResolvedValue({ accepted: true, capacityTherapistId: "dayong-quan" });
    const response = await POST(request(landingBooking({ landingLocale: "en", consentLanguage: LANDING_BOOKING_CONSENT.en })));
    expect(response.status).toBe(200);
    expect(flowMocks.sendMail.mock.calls[1][0].text).toContain("Consultation language: Mandarin");
  });
  it("revalidates the named therapist on a completed request retry", async () => {
    const input = landingBooking();
    flowMocks.claimConsultationSlot.mockResolvedValueOnce({ accepted: true, capacityTherapistId: "dayong-quan" });
    expect((await POST(request(input))).status).toBe(200);
    flowMocks.claimConsultationSlot.mockResolvedValueOnce({ accepted: false, reason: "identifier_in_use" });
    const retry = { ...input, landingConcept: "ocd", landingLocale: "en", preferredTherapist: "dayong-quan", consultationLanguage: "English", consentLanguage: LANDING_BOOKING_CONSENT.en };
    expect((await POST(request(retry))).status).toBe(409);
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(2);
  });
  it("does not email a named booking when the slot was taken", async () => {
    flowMocks.claimConsultationSlot.mockResolvedValue({ accepted: false, reason: "slot_unavailable" });
    const response = await POST(request(landingBooking()));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ slotUnavailable: true });
    expect(flowMocks.upsertConsultationLead).not.toHaveBeenCalled();
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
  });
  it.each([
    { consultationDate: "2026-09-09" },
    { preferredTherapist: "ryann-simpson" },
    { pool: ["ryann-simpson"] },
    { landingConcept: "unknown" },
    { landingLocale: "ar" },
    { consentLanguage: LANDING_BOOKING_CONSENT.en },
    { consultationLanguage: "Arabic" },
    { preferredTherapist: undefined },
    { consultationLanguage: undefined },
  ])("rejects an invalid landing pool, date, language, or consent before reserving %j", async (changes) => {
    expect((await POST(request(landingBooking(changes)))).status).toBe(400);
    expect(flowMocks.claimConsultationSlot).not.toHaveBeenCalled();
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
  });
  function quizBooking(overrides: Record<string, unknown> = {}) {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-07T15:00:00Z"));
    flowMocks.findBySubmissionTokenHash.mockResolvedValue({
      referenceId: "VQ-CALENDAR1", firstName: "Alex", email: "alex@example.com", phone: "416-555-0100", attribution: {},
    });
    return payload({ formVariant: "quiz_calendar", source: "quiz_result", lastName: "", quizSubmissionToken: "quiz-calendar-verified-token-1234567890", consultationDate: "2026-09-11", consultationTime: "9:00 AM", consentLanguage: QUIZ_BOOKING_CONSENT_TEXT, consentVersion: QUIZ_BOOKING_CONSENT_VERSION, ...overrides });
  }

  it("books a quiz slot using verified saved contact details and sends the appointment email once", async () => {
    const input = quizBooking();
    const response = await POST(request(input));
    expect(response.status).toBe(200);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ quizReferenceId: "VQ-CALENDAR1", preferredTime: "Friday, September 11 at 9:00 AM, 2026 (Toronto time)", consentVersion: QUIZ_BOOKING_CONSENT_VERSION }));
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({ date: "2026-09-11", time: "9:00 AM", source: "quiz_calendar" }));
    expect(flowMocks.markConsultationSlotBooked).toHaveBeenCalledOnce();
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(2);
    expect(flowMocks.sendMail).toHaveBeenLastCalledWith(expect.objectContaining({ to: "alex@example.com", subject: "Your 20-minute consultation is booked | Valisen", text: expect.stringContaining("Friday, September 11 at 9:00 AM, 2026 (Toronto time)") }));
    expect(flowMocks.sendMail.mock.calls[0][0]).toEqual(expect.objectContaining({
      priority: "high",
      headers: { Importance: "high", "X-Priority": "1" },
      subject: expect.stringContaining("ACTION REQUIRED: Consultation Booked"),
      text: expect.stringContaining("OFFICIAL CONSULTATION BOOKING"),
    }));
    await POST(request(input));
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["ryann-simpson", "2026-09-08", "5:00 PM"],
    ["tim-kahtava", "2026-09-08", "10:00 AM"],
    ["dayong-quan", "2026-09-11", "9:00 AM"],
  ])("books the quiz visitor's actual matched therapist %s", async (slug, date, time) => {
    const input = quizBooking({ preferredTherapist: slug, consultationDate: date, consultationTime: time });
    flowMocks.findBySubmissionTokenHash.mockResolvedValue({ referenceId: "VQ-CALENDAR1", firstName: "Alex", email: "alex@example.com", phone: "416-555-0100", attribution: {}, match: { status: "match", therapistSlug: slug } });
    const response = await POST(request(input)); expect(response.status).toBe(200);
    expect((await response.json()).bookedTherapistSlug).toBe(slug);
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({ pool: [slug], date, time, source: "quiz_calendar" }));
    expect(flowMocks.markConsultationSlotBooked).toHaveBeenCalledOnce();
    const clinic = flowMocks.sendMail.mock.calls.find(([mail]) => mail.to === "info@valisenmentalhealth.com")?.[0];
    expect(clinic?.text).toContain("The client selected this therapist");
  });

  it("records a quiz visitor's chosen therapist only when it is one of their saved matches", async () => {
    const savedLead = {
      referenceId: "VQ-CALENDAR1", firstName: "Alex", email: "alex@example.com", phone: "416-555-0100", attribution: {},
      match: { status: "match", therapistSlug: "tim-kahtava", reasons: [], alternative: { therapistSlug: "dayong-quan", reasons: [] } },
    };
    const chosen = quizBooking({ preferredTherapist: "dayong-quan" });
    flowMocks.findBySubmissionTokenHash.mockResolvedValue(savedLead);
    expect((await POST(request(chosen))).status).toBe(200);
    expect(flowMocks.upsertConsultationLead).toHaveBeenLastCalledWith(expect.objectContaining({ preferredTherapist: "Dayong Quan" }));

    const other = quizBooking({ preferredTherapist: "ryann-simpson", clientSubmissionId: "quiz-calendar-other-choice-0001", consultationDate: "2026-09-08", consultationTime: "5:00 PM" });
    flowMocks.findBySubmissionTokenHash.mockResolvedValue(savedLead);
    expect((await POST(request(other))).status).toBe(400);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledTimes(1);
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({ pool: ["dayong-quan"] }));
  });

  it("books a /welcome slot through the same claim and high-priority notification path", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-07T15:00:00Z"));
    const response = await POST(request(payload({
      formVariant: "welcome",
      source: "google_ads",
      consultationDate: "2026-09-11",
      consultationTime: "9:40 AM",
      preferredSlotLabel: "Friday, September 11 at 9:40 AM",
    })));

    expect(response.status).toBe(200);
    expect(flowMocks.claimConsultationSlot).toHaveBeenCalledWith(expect.objectContaining({
      date: "2026-09-11",
      time: "9:40 AM",
      source: "welcome",
    }));
    expect(flowMocks.markConsultationSlotBooked).toHaveBeenCalledOnce();
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(2);
    expect(flowMocks.sendMail.mock.calls[0][0]).toEqual(expect.objectContaining({
      priority: "high",
      subject: expect.stringContaining("ACTION REQUIRED: Consultation Booked"),
    }));
  });

  it("rejects a slot claimed by another user before CRM or email side effects", async () => {
    flowMocks.claimConsultationSlot.mockResolvedValue({
      accepted: false,
      reason: "slot_unavailable",
    });
    const response = await POST(request(quizBooking()));

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({ slotUnavailable: true });
    expect(flowMocks.upsertConsultationLead).not.toHaveBeenCalled();
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
  });

  it.each([{ quizSubmissionToken: undefined }, { email: "attacker@example.com" }, { consentVersion: "consultation-coordination-v1" }, { consultationDate: "2026-09-12" }, { consultationTime: "8:40 AM" }])("rejects unverified or invalid quiz bookings before notification %j", async (overrides) => {
    const response = await POST(request(quizBooking(overrides)));
    expect(response.status).toBe(400);
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
    expect(flowMocks.upsertConsultationLead).not.toHaveBeenCalled();
  });
  it("rejects cross-origin requests before processing a form", async () => {
    const response = await POST(request(payload(), "https://attacker.example"));
    expect(response.status).toBe(403);
  });

  it("rejects a same-host request from a different scheme", async () => {
    const response = await POST(request(payload(), "http://valisenmentalhealth.com"));
    expect(response.status).toBe(403);
  });

  it("enforces the body limit even without a Content-Length header", async () => {
    const response = await POST(
      request(payload({ notes: "x".repeat(25_000) })),
    );
    expect(response.status).toBe(413);
  });

  it("rejects unknown payload fields", async () => {
    const response = await POST(request(payload({ admin: true })));
    expect(response.status).toBe(400);
  });

  it("silently accepts a filled honeypot without external side effects", async () => {
    const response = await POST(request(payload({ website: "spam.example" })));
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ ok: true });
  });

  it("never issues an ads conversion receipt for honeypot fake success", async () => {
    const proof = googleAdsProof();
    const response = await POST(
      request(
        payload({
          website: "spam.example",
          googleAdsSessionId: proof.claim.sessionId,
          googleAdsJourneyToken: proof.token,
        }),
      ),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(flowMocks.linkGoogleAdsConsultation).not.toHaveBeenCalled();
  });

  it("requires the exact, versioned consultation consent", async () => {
    const response = await POST(request(payload({ consentLanguage: "I agree" })));
    expect(response.status).toBe(400);
  });

  it("requires a valid phone number", async () => {
    const missing = await POST(request(payload({ phone: "" })));
    expect(missing.status).toBe(400);
    await expect(missing.json()).resolves.toMatchObject({
      error: "Please provide a valid phone number.",
    });

    const invalid = await POST(request(payload({ phone: "call me" })));
    expect(invalid.status).toBe(400);
  });

  it("does not store a therapist preference when the landing-page form omits it", async () => {
    const response = await POST(
      request(
        payload({
          preferredTherapist: undefined,
          source: "paid_search_landing",
        }),
      ),
    );

    expect(response.status).toBe(200);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(
      expect.objectContaining({ preferredTherapist: undefined }),
    );
    expect(flowMocks.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        text: expect.stringContaining("Preferred therapist:     Not provided"),
      }),
    );
  });

  it.each([false, true])("saves a first-name-only welcome request (signed Ads: %s)", async (signedAds) => {
    const proof = signedAds ? googleAdsProof() : undefined;
    const response = await POST(request(payload({
      formVariant: "welcome",
      firstName: "Alex",
      lastName: "",
      source: signedAds ? "google_ads" : "paid_search_landing",
      googleAdsSessionId: proof?.claim.sessionId,
      googleAdsJourneyToken: proof?.token,
    })));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      referenceId: expect.stringMatching(/^VC-[A-Z0-9]+$/),
      crmSaved: true,
      ...(signedAds ? { googleAdsThankYouReady: true } : {}),
    });
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(
      expect.objectContaining({
        firstName: "Alex",
        lastName: "",
        sourceKind: signedAds ? "google_ads" : "website",
      }),
    );
    expect(flowMocks.upsertConsultationLead.mock.calls[0][0]).not.toHaveProperty("formVariant");
    expect(flowMocks.verifyTurnstile).toHaveBeenCalledOnce();
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(2);
    expect(flowMocks.sendMail).toHaveBeenLastCalledWith(expect.objectContaining({
      to: "alex@example.com",
      replyTo: "info@valisenmentalhealth.com",
      subject: "We've received your consultation request | Valisen",
      text: expect.stringContaining("within 24 hours"),
      html: expect.stringContaining('href="https://valisenmentalhealth.janeapp.com/"'),
      messageId: "<consultation-visitor-11111111-1111-4111-8111-111111111111@valisenmentalhealth.com>",
    }));
  });

  it("keeps visitor confirmation restricted to the welcome form", async () => {
    const response = await POST(request(payload()));
    expect(response.status).toBe(200);
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(1);
    expect(flowMocks.sendMail).toHaveBeenCalledWith(expect.objectContaining({
      to: "info@valisenmentalhealth.com",
    }));
  });

  it("does not repeat private intake details in the welcome receipt", async () => {
    const response = await POST(request(payload({
      formVariant: "welcome",
      notes: "Sensitive private intake notes",
    })));
    expect(response.status).toBe(200);
    const receipt = flowMocks.sendMail.mock.calls.find(([message]) => message.to === "alex@example.com")?.[0];
    expect(receipt).toBeDefined();
    for (const body of [receipt.text, receipt.html]) {
      expect(body).not.toContain("Sensitive private intake notes");
      expect(body).not.toContain("416-555-0100");
      expect(body).not.toContain("Individual Therapy");
      expect(body).not.toContain("alex@example.com");
    }
  });

  it("does not resend the welcome receipt when the browser retries a completed request", async () => {
    const input = payload({ formVariant: "welcome" });
    expect((await POST(request(input))).status).toBe(200);
    const duplicate = await POST(request(input));
    expect(duplicate.status).toBe(200);
    await expect(duplicate.json()).resolves.toMatchObject({ duplicate: true });
    expect(flowMocks.sendMail).toHaveBeenCalledTimes(2);
  });

  it.each([true, false])("does not send welcome mail without owning the durable claim (already sent: %s)", async (alreadySent) => {
    flowMocks.claimConsultationNotification.mockResolvedValue({
      accepted: true,
      claimed: false,
      alreadySent,
      reason: alreadySent ? "already_sent" : "lease_active",
    });
    const response = await POST(request(payload({ formVariant: "welcome" })));
    expect(response.status).toBe(alreadySent ? 200 : 202);
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
  });

  it("preserves successful intake if the visitor email fails", async () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      flowMocks.sendMail.mockResolvedValueOnce({ messageId: "clinic" })
        .mockRejectedValueOnce(new Error("SMTP unavailable"));
      const response = await POST(request(payload({ formVariant: "welcome" })));
      expect(response.status).toBe(200);
      await expect(response.json()).resolves.toMatchObject({ ok: true, crmSaved: true });
      expect(flowMocks.completeConsultationNotificationClaim).toHaveBeenCalledWith(
        expect.any(String), expect.any(String), expect.any(String), "sent",
      );
      expect(warning).toHaveBeenCalledWith(
        expect.stringContaining("visitor confirmation failed VC-"), "Error",
      );
    } finally {
      warning.mockRestore();
    }
  });

  it("does not send a visitor receipt when the clinic notification fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      flowMocks.sendMail.mockRejectedValueOnce(new Error("SMTP unavailable"));
      const response = await POST(request(payload({ formVariant: "welcome" })));
      expect(response.status).toBe(503);
      expect(flowMocks.sendMail).toHaveBeenCalledTimes(1);
      expect(flowMocks.sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: "info@valisenmentalhealth.com" }));
    } finally {
      log.mockRestore();
    }
  });

  it("does not email a welcome honeypot submission", async () => {
    const response = await POST(request(payload({ formVariant: "welcome", website: "spam.example" })));
    expect(response.status).toBe(200);
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
  });

  it.each([
    { formVariant: "welcome", firstName: "  ", lastName: "" },
    { formVariant: "another-form", lastName: "" },
    { formVariant: true, lastName: "" },
  ])("rejects an empty welcome name and preserves other form validation: %j", async (overrides) => {
    const response = await POST(request(payload(overrides)));
    expect(response.status).toBe(400);
    expect(flowMocks.upsertConsultationLead).not.toHaveBeenCalled();
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
  });
  it("rejects a private consultation request without the not-covered-by-OHIP acknowledgement", async () => {
    for (const change of [{ privatePayAcknowledged: false }, { privatePayAcknowledged: undefined }, { privatePayAcknowledgementVersion: "stale-version" }]) {
      const response = await POST(request(payload(change)));
      expect(response.status).toBe(400);
      expect((await response.json()).error).toMatch(/not covered by OHIP/);
    }
    expect(flowMocks.upsertConsultationLead).not.toHaveBeenCalled();
    expect(flowMocks.sendMail).not.toHaveBeenCalled();
  });

  it("records the private-fee acknowledgement in the clinic notification", async () => {
    expect((await POST(request(payload()))).status).toBe(200);
    const clinic = flowMocks.sendMail.mock.calls.find(([mail]) => mail.to === "info@valisenmentalhealth.com")?.[0];
    expect(clinic?.text).toContain("PRIVATE PSYCHOTHERAPY FEE ACKNOWLEDGEMENT (NOT OHIP)");
    expect(clinic?.text).toContain(PRIVATE_PAY_ACKNOWLEDGEMENT_VERSION);
  });

  it("allows a single name on the main website consultation form", async () => {
    const response = await POST(request(payload({ lastName: "" })));
    expect(response.status).toBe(200);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(expect.objectContaining({ firstName:"Alex",lastName:"" }));
  });

  it("accepts only a strict non-PII checkpoint attribution object", async () => {
    const attribution = {
      source: "mental_battery_checkpoint",
      checkpointCode: "VMH-04",
      sessionId: "f27de343-dd23-48d7-988a-30ef6a97f31c",
    };
    const valid = await POST(
      request(
        payload({
          source: "mental_battery_checkpoint",
          checkpointAttribution: attribution,
          website: "spam.example",
        }),
      ),
    );
    expect(valid.status).toBe(200);

    const answerSmuggling = await POST(
      request(
        payload({
          source: "mental_battery_checkpoint",
          checkpointAttribution: { ...attribution, answer: "private" },
        }),
      ),
    );
    expect(answerSmuggling.status).toBe(400);
  });

  it("downgrades an unverified Google Ads browser claim without blocking intake", async () => {
    const response = await POST(
      request(
        payload({
          source: "google_ads",
          googleAdsSessionId: "gas-12345678-1234-4234-9234-123456789abc",
        }),
      ),
    );
    expect(response.status).toBe(200);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceKind: "website",
        sourceDetail: "website",
      }),
    );
    expect(flowMocks.linkGoogleAdsConsultation).not.toHaveBeenCalled();
  });

  it("server-forces a signed same-domain journey into its isolated source and receipt", async () => {
    const proof = googleAdsProof();
    const response = await POST(
      request(
        payload({
          source: "website",
          funnelSessionId: "fs-12345678-1234-4234-9234-123456789abc",
          googleAdsSessionId: proof.claim.sessionId,
          googleAdsJourneyToken: proof.token,
          attribution: {
            source: "meta",
            medium: "paid-social",
            campaign: "client_claim",
          },
        }),
      ),
    );

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      ok: true,
      googleAdsThankYouReady: true,
    });
    expect(body.googleAdsConversionReceipt).toEqual(expect.any(String));
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceKind: "google_ads",
        sourceDetail: "google_ads",
        funnelSessionId: undefined,
        attribution: {
          source: "google",
          medium: "cpc",
          campaign: "trusted_campaign",
          content: "creative_7",
        },
      }),
    );
    expect(flowMocks.linkGoogleAdsConsultation).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId: proof.claim.sessionId }),
    );
  });

  it("uses the signed session instead of a stale client session ID", async () => {
    const proof = googleAdsProof();
    const response = await POST(
      request(
        payload({
          source: "website",
          googleAdsSessionId: "gas-12345678-1234-4234-9234-123456789abc",
          googleAdsJourneyToken: proof.token,
        }),
      ),
    );
    expect(response.status).toBe(200);
    expect(flowMocks.linkGoogleAdsConsultation).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId: proof.claim.sessionId }),
    );
  });

  it("keeps the saved success inline when the ads journey link is not verified", async () => {
    const proof = googleAdsProof();
    flowMocks.linkGoogleAdsConsultation.mockResolvedValueOnce({
      accepted: false,
      linked: false,
    });
    const response = await POST(
      request(
        payload({
          googleAdsSessionId: proof.claim.sessionId,
          googleAdsJourneyToken: proof.token,
        }),
      ),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      googleAdsThankYouReady: false,
    });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("accepts a verified quiz handoff with VMH attribution and preserves both CRM links", async () => {
    const quizSubmissionToken = "verified-quiz-submission-token-1234567890";
    const restoredBrowserSession = "fs-restored-browser-session-1234567890";
    const checkpointAttribution = {
      source: "mental_battery_checkpoint" as const,
      checkpointCode: "VMH-04" as const,
      sessionId: "f27de343-dd23-48d7-988a-30ef6a97f31c",
    };
    flowMocks.findBySubmissionTokenHash.mockResolvedValue({
      referenceId: "VQ-CROSSFLOW1",
      firstName: "Alex",
      email: "alex@example.com",
      phone: "416-555-0100",
      attribution: {
        source: "meta",
        medium: "paid-social",
        campaign: "vmh-quiz",
      },
    });
    persistCheckpointConsultation.mockResolvedValue({
      accepted: true,
      placementId: "b3623126-9328-4ab8-9f20-f29837bcbcd3",
      sessionId: checkpointAttribution.sessionId,
    });

    const response = await POST(
      request(
        payload({
          source: "mental_battery_checkpoint",
          checkpointAttribution,
          quizSubmissionToken,
          funnelSessionId: restoredBrowserSession,
        }),
      ),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      checkpointAttributionSaved: true,
      crmSaved: true,
    });
    expect(flowMocks.findBySubmissionTokenHash).toHaveBeenCalledTimes(1);
    expect(flowMocks.upsertConsultationLead).toHaveBeenCalledTimes(1);

    for (const [crmInput] of flowMocks.upsertConsultationLead.mock.calls) {
      expect(crmInput).toEqual(
        expect.objectContaining({
          quizReferenceId: "VQ-CROSSFLOW1",
          sourceKind: "mental_battery_checkpoint",
          sourceDetail: "mental_battery_checkpoint",
          checkpointCode: "VMH-04",
          checkpointSessionId: checkpointAttribution.sessionId,
          attribution: {
            source: "meta",
            medium: "paid-social",
            campaign: "vmh-quiz",
          },
        }),
      );
      // The verified quiz reference makes Supabase resolve the original quiz
      // session. A session created while restoring the result cannot replace it.
      expect(crmInput).toHaveProperty("funnelSessionId", undefined);
      expect(crmInput.funnelSessionId).not.toBe(restoredBrowserSession);
    }
  });

  it("retries transient checkpoint attribution failures with the same reference", async () => {
    vi.useFakeTimers();
    persistCheckpointConsultation
      .mockRejectedValueOnce(new Error("temporary outage"))
      .mockRejectedValueOnce(new Error("temporary outage"))
      .mockResolvedValueOnce({
        accepted: true,
        placementId: "a2523126-9328-4ab8-9f20-f29837bcbcd2",
        sessionId: "eaed651f-b6fa-4672-bfc9-4fad2981b543",
      });

    const attribution = {
      source: "mental_battery_checkpoint" as const,
      checkpointCode: "VMH-04" as const,
      sessionId: "f27de343-dd23-48d7-988a-30ef6a97f31c",
    };
    const resultPromise = recordCheckpointAttribution(
      attribution,
      "VC-ABC1234567",
    );
    await vi.runAllTimersAsync();

    await expect(resultPromise).resolves.toEqual({
      saved: true,
      placementId: "a2523126-9328-4ab8-9f20-f29837bcbcd2",
    });
    expect(persistCheckpointConsultation).toHaveBeenCalledTimes(3);
    expect(persistCheckpointConsultation).toHaveBeenLastCalledWith({
      anonymousSessionId: attribution.sessionId,
      checkpointCode: attribution.checkpointCode,
      consultationReferenceId: "VC-ABC1234567",
      status: "submitted",
    });
  });

  it("repairs only the original checkpoint attribution on a safe duplicate", async () => {
    const attribution = {
      source: "mental_battery_checkpoint" as const,
      checkpointCode: "VMH-04" as const,
      sessionId: "f27de343-dd23-48d7-988a-30ef6a97f31c",
    };
    markSubmissionCompleted(
      "11111111-1111-4111-8111-111111111111",
      "VC-ABC1234567",
      Date.now(),
      attribution,
    );
    persistCheckpointConsultation.mockResolvedValue({
      accepted: true,
      placementId: "a2523126-9328-4ab8-9f20-f29837bcbcd2",
      sessionId: "eaed651f-b6fa-4672-bfc9-4fad2981b543",
    });

    const duplicate = await POST(
      request(
        payload({
          source: "mental_battery_checkpoint",
          checkpointAttribution: attribution,
        }),
      ),
    );
    expect(duplicate.status).toBe(200);
    await expect(duplicate.json()).resolves.toMatchObject({
      ok: true,
      duplicate: true,
      referenceId: "VC-ABC1234567",
      checkpointAttributionSaved: true,
    });

    const mismatched = await POST(
      request(
        payload({
          source: "mental_battery_checkpoint",
          checkpointAttribution: {
            ...attribution,
            checkpointCode: "VMH-05",
          },
        }),
      ),
    );
    expect(mismatched.status).toBe(409);
    expect(persistCheckpointConsultation).toHaveBeenCalledTimes(1);
  });

  it("returns a signed repair capability when a safe duplicate still cannot persist attribution", async () => {
    vi.useFakeTimers();
    const repairSecret = "consultation-repair-test-secret".padEnd(64, "x");
    process.env.CHECKPOINT_ATTRIBUTION_REPAIR_SECRET = repairSecret;
    const attribution = {
      source: "mental_battery_checkpoint" as const,
      checkpointCode: "VMH-04" as const,
      sessionId: "f27de343-dd23-48d7-988a-30ef6a97f31c",
    };
    markSubmissionCompleted(
      "11111111-1111-4111-8111-111111111111",
      "VC-ABC1234567",
      Date.now(),
      attribution,
    );
    persistCheckpointConsultation.mockRejectedValue(new Error("temporary outage"));
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const responsePromise = POST(
      request(
        payload({
          source: "mental_battery_checkpoint",
          checkpointAttribution: attribution,
        }),
      ),
    );
    await vi.runAllTimersAsync();
    const response = await responsePromise;
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      ok: true,
      duplicate: true,
      checkpointAttributionSaved: false,
    });
    expect(body.checkpointAttributionRepairToken).toBeTypeOf("string");
    expect(
      verifyCheckpointAttributionRepairToken(
        body.checkpointAttributionRepairToken,
        { secret: repairSecret },
      ),
    ).toMatchObject({ attribution, referenceId: "VC-ABC1234567" });
    expect(persistCheckpointConsultation).toHaveBeenCalledTimes(3);

    error.mockRestore();
    delete process.env.CHECKPOINT_ATTRIBUTION_REPAIR_SECRET;
  });
});
