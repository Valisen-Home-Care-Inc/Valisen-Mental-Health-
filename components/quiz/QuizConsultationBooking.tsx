"use client";
import { announceConsultationBooked } from "@/lib/useConsultationAvailability";

import { useCallback, useEffect, useRef, useState } from "react";
import PrivatePayAcknowledgement from "@/components/PrivatePayAcknowledgement";
import { PRIVATE_PAY_ACKNOWLEDGEMENT_ERROR, privatePayAcknowledgementFields } from "@/lib/privatePayAcknowledgement";
import Image from "next/image";
import { ArrowRight, CheckCircle2, LoaderCircle, Phone } from "lucide-react";
import styles from "./ResultsReveal.module.css";
import ConsultationTimeSlotPicker from "@/components/paid-search/ConsultationTimeSlotPicker";
import TurnstileWidget from "@/components/TurnstileWidget";
import { CONSULTATION_DAYS, confirmedConsultationReferenceFromResponse, type ConsultationSlotSelection } from "@/lib/consultation";
import { QUIZ_BOOKING_CONSENT_TEXT, QUIZ_BOOKING_CONSENT_VERSION, torontoCalendarToday } from "@/lib/quizConsultation";
import { isRequestOnlyTherapist, usualConsultationHoursText, type ConsultationTherapist } from "@/lib/consultationSchedules";
import { getTherapistBySlug } from "@/lib/therapists";

// Matches the website consultation request, which this sends for therapists
// whose calls the clinic arranges itself.
const REQUEST_CONSENT_TEXT = "I consent to Valisen Mental Health using the name, email address, and phone number I have provided to contact me regarding my consultation request and to coordinate a consultation within my preferred availability.";
const REQUEST_CONSENT_VERSION = "consultation-coordination-v1";

export type BookingTherapistChoice = { slug: string; firstName: string; photo?: string };

/**
 * One-tap consultation booking. The visitor already gave (and verified) their
 * contact details to unlock results, so choosing a time and tapping "Book now"
 * books immediately. The consent wording is shown directly under the button
 * and submitted verbatim; the invisible security check runs on that tap.
 */
export default function QuizConsultationBooking({ submissionToken, firstName, email, phone, chosenTherapist, exploring, onInteraction, onBooked, onLockChange }: {
  submissionToken: string;
  firstName: string;
  email: string;
  phone: string;
  chosenTherapist: BookingTherapistChoice | null;
  exploring: boolean;
  onInteraction: (action: "date_selected" | "time_selected" | "consent_changed" | "booking_clicked" | "booking_failed" | "booking_completed") => void;
  onBooked: (reference: string) => void;
  onLockChange?: (locked: boolean) => void;
}) {
  const [today] = useState(() => torontoCalendarToday());
  const [selection, setSelection] = useState<ConsultationSlotSelection | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [executeKey, setExecuteKey] = useState(0);
  const [availabilityRefreshKey, setAvailabilityRefreshKey] = useState(0);
  const [sending, setSending] = useState(false);
  const [locked, setLocked] = useState(false);
  const request = useRef<Record<string, unknown> | null>(null);
  const requestedLabel = useRef("");
  const [requestLabel, setRequestLabel] = useState("");
  useEffect(() => { onLockChange?.(locked); }, [locked, onLockChange]);
  const [error, setError] = useState<string | null>(null);
  const [privatePayAck, setPrivatePayAck] = useState(false);
  const [booked, setBooked] = useState<{ reference: string; label: string; therapistName?: string; requested?: boolean } | null>(null);
  const [started] = useState(() => Date.now());
  const submissionId = useRef<string | null>(null);
  const inFlight = useRef(false);
  const waitingForToken = useRef(false);

  const preferredTherapist = chosenTherapist?.slug ?? "flexible";
  const requestOnly = isRequestOnlyTherapist(chosenTherapist?.slug);
  useEffect(() => {
    setSelection(null);
    submissionId.current = null;
    setError(null);
  }, [preferredTherapist]);

  const send = useCallback(async (verification: string) => {
    const submitted = request.current;
    if (inFlight.current || !submitted) return;
    inFlight.current = true;
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/submit-intake", {
        method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(35000),
        body: JSON.stringify({ ...submitted, turnstileToken: verification }),
      });
      const body = await response.json().catch(() => null);
      if (response.status === 409 && body?.slotUnavailable) {
        setSelection(null);
        setAvailabilityRefreshKey((value) => value + 1);
        request.current = null; setLocked(false);
      }
      if ([400, 403].includes(response.status)) { request.current = null; setLocked(false); }
      const reference = confirmedConsultationReferenceFromResponse(body);
      if (!response.ok || !reference) throw new Error(body?.error || "We couldn't book your consultation. Please try again.");
      if (submitted.bookingStage === "contact") {
        setBooked({ reference, label: "", therapistName: getTherapistBySlug(String(submitted.preferredTherapist))?.name, requested: true });
      } else {
        const therapistName = getTherapistBySlug(body.bookedTherapistSlug)?.name;
        setBooked({ reference, label: requestedLabel.current, therapistName });
        announceConsultationBooked();
      }
      onInteraction("booking_completed");
      onBooked(reference);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Please try again.");
      onInteraction("booking_failed");
      setToken(null);
      setResetKey((value) => value + 1);
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  }, [onBooked, onInteraction]);

  // The security widget re-renders itself whenever its callbacks change, so
  // they must stay stable across parent re-renders (scrolling, selection).
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  }, [send]);

  const handleToken = useCallback((value: string | null) => {
    setToken(value);
    if (value && waitingForToken.current) {
      waitingForToken.current = false;
      void sendRef.current(value);
    }
  }, []);

  const handleVerificationError = useCallback(() => {
    waitingForToken.current = false;
    setSending(false);
    setError("Secure verification could not finish. Please try again.");
  }, []);

  function bookNow() {
    if (inFlight.current || booked) return;
    onInteraction("booking_clicked");
    if (!request.current && !privatePayAck) {
      setError(PRIVATE_PAY_ACKNOWLEDGEMENT_ERROR);
      return;
    }
    if (!request.current && !requestOnly && selection?.kind !== "specific") {
      setError("Please choose a day and time first.");
      return;
    }
    submissionId.current ||= crypto.randomUUID();
    if (!request.current && requestOnly) {
      setRequestLabel(`Request a call with ${chosenTherapist?.firstName}`);
      request.current = {
        formVariant: "website", bookingStage: "contact", clientSubmissionId: submissionId.current, formStartedAt: started,
        firstName, lastName: "", email, phone, reason: "Not Sure", preferredTherapist,
        quizSubmissionToken: submissionToken, source: "quiz_result", days: CONSULTATION_DAYS, timeOfDay: "flexible",
        consent: true, consentLanguage: REQUEST_CONSENT_TEXT, consentVersion: REQUEST_CONSENT_VERSION, website: "",
        ...privatePayAcknowledgementFields(),
      };
    } else if (!request.current && selection?.kind === "specific") {
      requestedLabel.current = selection.label;
      setRequestLabel(selection.label);
      request.current = {
        formVariant: "quiz_calendar", clientSubmissionId: submissionId.current, formStartedAt: started,
        firstName, lastName: "", email, phone, reason: "Not Sure", preferredTherapist,
        quizSubmissionToken: submissionToken, source: "quiz_result",
        consultationDate: selection.date, consultationTime: selection.time, days: CONSULTATION_DAYS, timeOfDay: selection.availability,
        consent: true, consentLanguage: QUIZ_BOOKING_CONSENT_TEXT, consentVersion: QUIZ_BOOKING_CONSENT_VERSION, website: "",
        ...privatePayAcknowledgementFields(),
      };
    }
    setLocked(true);
    setError(null);
    if (token) {
      void send(token);
      return;
    }
    // Run the invisible security check now and book as soon as it passes.
    waitingForToken.current = true;
    setSending(true);
    setExecuteKey((value) => value + 1);
  }

  if (booked) {
    return (
      <div role="status" className={styles.booked} data-result-section="booking">
        <CheckCircle2 size={44} aria-hidden="true" />
        <h2>{booked.requested ? "We have your request." : firstName ? `You're booked, ${firstName}!` : "You're booked!"}</h2>
        {booked.requested ? <p>Our team will contact you within 24 hours to set a time for your free 20-minute phone call{booked.therapistName ? ` with ${booked.therapistName}` : ""}. No time has been booked yet.</p> : <p>{booked.therapistName ? `With ${booked.therapistName}. ` : ""}{booked.label} (Toronto time). Your free 20-minute call is by phone{phone ? ` — we'll call ${phone}` : ""}.</p>}
        <p>Watch your email for your confirmation.</p>
        <small>Reference: {booked.reference}</small>
      </div>
    );
  }

  const ready = locked || requestOnly || selection?.kind === "specific";

  return (
    <div className={styles.booking} data-result-section="booking">
      <div className={styles.bookingHeader}>
        <p className={styles.eyebrow}>Free · 20 minutes · by phone</p>
        <h2>{requestOnly ? `Ask for a free call with ${chosenTherapist?.firstName}` : exploring ? "Whenever you're ready, pick a time" : "Pick a time for your free call"}</h2>
        <p className={styles.bookingMeta}><Phone size={14} aria-hidden="true" />No cost, no commitment. Toronto time.</p>
      </div>
      {chosenTherapist ? (
        <p className={styles.preference}>
          {chosenTherapist.photo ? <Image src={chosenTherapist.photo} alt="" width={36} height={36} /> : null}
          {requestOnly
            ? <span>{usualConsultationHoursText(chosenTherapist.slug) ? <><strong>{chosenTherapist.firstName}</strong> is usually available {usualConsultationHoursText(chosenTherapist.slug)}. </> : null}Send your request and we&apos;ll contact you within 24 hours to set a time that suits you.</span>
            : <span>Available times with <strong>{chosenTherapist.firstName}</strong> for your free 20-minute phone call.</span>}
        </p>
      ) : null}
      {requestOnly ? null : <fieldset disabled={sending || locked} className="min-w-0" onClick={(event) => {
        const button = (event.target as HTMLElement).closest("button[aria-pressed]");
        if (button?.closest('[aria-label^="Choose a date"]')) onInteraction("date_selected");
      }}>
        <ConsultationTimeSlotPicker
          key={preferredTherapist}
          therapistSlug={chosenTherapist?.slug as ConsultationTherapist | undefined}
          idPrefix="quiz-consultation-slot"
          tone="brand"
          value={selection}
          calendarToday={today}
          allowFlexible={false}
          invalid={Boolean(error && !selection)}
          availabilityRefreshKey={availabilityRefreshKey}
          onChange={(value) => {
            setSelection(value);
            setError(null);
            if (value?.kind === "specific") onInteraction("time_selected");
          }}
        />
      </fieldset>}
      <div className={styles.bookBar}>
        <div className="min-w-0">
          <p className={styles.bookSummary}>
            {locked ? requestLabel : requestOnly ? `Free 20-minute call with ${chosenTherapist?.firstName}` : selection?.kind === "specific" ? selection.label : "Choose a day and time above"}
          </p>
          <p className={styles.bookingAs}>
            {requestOnly ? "Requesting as" : "Booking as"} {firstName || "you"}{phone ? ` · ${phone}` : ""}{email ? ` · ${email}` : ""}
          </p>
        </div>
        <button type="button" className={styles.bookButton} onClick={bookNow} disabled={!ready || sending}>
          {sending ? <><LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> {requestOnly ? "Sending…" : "Booking…"}</> : <>{requestOnly ? "Request my call" : "Book now"} <ArrowRight size={18} aria-hidden="true" /></>}
        </button>
        <PrivatePayAcknowledgement
          checked={privatePayAck}
          disabled={locked}
          onChange={(value) => { setPrivatePayAck(value); if (value) setError(null); }}
          className={styles.bookAck}
          inputClassName={styles.bookAckInput}
          showOhipLink={false}
        />
        <p className={styles.bookConsent}>By tapping “{requestOnly ? "Request my call" : "Book now"}”, you confirm: {requestOnly ? REQUEST_CONSENT_TEXT : QUIZ_BOOKING_CONSENT_TEXT}</p>
      </div>
      {error ? <p role="alert" className={styles.bookError}>{error}</p> : null}
      <TurnstileWidget action="consultation_request" execution="execute" reserveSpace={false} executeKey={executeKey} onToken={handleToken} onError={handleVerificationError} resetKey={resetKey} />
    </div>
  );
}
