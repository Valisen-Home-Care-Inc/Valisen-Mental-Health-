"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import TurnstileWidget from "@/components/TurnstileWidget";
import WebsiteConsultationCalendar from "@/components/WebsiteConsultationCalendar";
import { trackFunnelEvent } from "@/lib/analytics";
import { captureCampaignAttribution, type CampaignAttribution } from "@/lib/campaignAttribution";
import { getCheckpointSessionStorage, readCheckpointSession } from "@/lib/checkpoints/session";
import {
  CONSULTATION_DAYS,
  confirmedConsultationReferenceFromResponse,
  isValidConsultationPhone,
} from "@/lib/consultation";
import { getFirstPartyFunnelSessionId } from "@/lib/funnelTracking";
import { isGoogleAdsJourneyActive } from "@/lib/googleAdsJourney";
import {
  COUPLES_REQUEST_URL,
  COUPLES_THERAPY,
  MATCHING_FORM_URL,
  YOUTH_REQUEST_URL,
  YOUTH_THERAPY,
  getConsultationRequestUrl,
  therapistForRequest,
  type SpecificTherapistSlug,
} from "@/lib/intake";
import { formatReferralPhone } from "@/lib/phoneFormatting";
import { PRIVATE_PAY_ACKNOWLEDGEMENT, PRIVATE_PAY_ACKNOWLEDGEMENT_ERROR, privatePayAcknowledgementFields } from "@/lib/privatePayAcknowledgement";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

/** Same consent wording and version as /consultation, which posts to the same endpoint. */
const CONSENT_TEXT =
  "I consent to Valisen Mental Health using the name, email address, and phone number I have provided to contact me regarding my consultation request and to coordinate a consultation within my preferred availability.";
const CONSENT_VERSION = "consultation-coordination-v1";

/** Who can come, for each kind of page. The first option is the default. */
const AUDIENCES = {
  couples: {
    fullPageUrl: COUPLES_REQUEST_URL,
    options: [
      [COUPLES_THERAPY, "Both of us (couples therapy)"],
      ["Individual Therapy", "Just me (individual therapy)"],
      ["Not Sure", "Not sure yet"],
    ],
  },
  adhd: {
    fullPageUrl: MATCHING_FORM_URL,
    options: [
      ["Individual Therapy", "Me"],
      [COUPLES_THERAPY, "My partner and me"],
      [YOUTH_THERAPY, "My child or teen"],
      ["Not Sure", "Not sure yet"],
    ],
  },
  general: {
    fullPageUrl: MATCHING_FORM_URL,
    options: [
      ["Individual Therapy", "Me"],
      [COUPLES_THERAPY, "My partner and me"],
      [YOUTH_THERAPY, "My child or teen"],
      ["Not Sure", "Not sure yet"],
    ],
  },
  youth: {
    fullPageUrl: YOUTH_REQUEST_URL,
    options: [
      [YOUTH_THERAPY, "My child or teen"],
      ["Individual Therapy", "Me, as an adult"],
      ["Not Sure", "Not sure yet"],
    ],
  },
} as const;

/** What the folded part of the form is for, on each kind of page. */
const OPTIONAL_LABEL: Record<keyof typeof AUDIENCES, string> = {
  couples: "Coming on your own, or want to add a note?",
  adhd: "Booking for a child, or want to pick a therapist?",
  general: "Coming as a couple, booking for a child, or want to pick a therapist?",
  youth: "Booking for yourself, or want to add a note?",
};

const INITIAL = {
  fullName: "",
  email: "",
  phone: "",
  therapyType: "",
  therapist: "flexible",
  notes: "",
  consent: false,
  privatePayAck: false,
  website: "",
};
type Data = typeof INITIAL;
type Errors = Partial<Record<keyof Data | "turnstile", string>>;

const STEP = { page: "consultation", ctaPlacement: "consultation_primary", funnelStep: 1 } as const;

/**
 * The consultation request, on the page itself. It saves the same request as
 * /consultation and then opens the same calendar. Visitors whose visit started
 * from an ad or a checkpoint are sent to /consultation, which carries that
 * source through to the booking.
 */
export default function EmbeddedConsultationForm({
  heading,
  intro,
  privacyNote,
  therapistSlug,
  audience = "couples",
  therapists = [],
  card = false,
}: {
  heading: ReactNode;
  intro?: string;
  /** Only the form itself, to sit beside a page's headline. */
  card?: boolean;
  privacyNote?: string;
  therapistSlug?: SpecificTherapistSlug;
  audience?: keyof typeof AUDIENCES;
  /** The therapists this page is about. The form and calendar offer only them. */
  therapists?: Array<{ slug: string; name: string; languages: string[] }>;
}) {
  const { options, fullPageUrl } = AUDIENCES[audience];
  const fallbackUrl = therapistSlug
    ? `${getConsultationRequestUrl(therapistSlug, "website")}${audience === "couples" ? "&service=couples" : audience === "youth" ? "&service=child-youth" : ""}`
    : fullPageUrl;
  const [data, setData] = useState<Data>({ ...INITIAL, therapyType: options[0][0], therapist: therapistSlug ?? "flexible" });
  const [errors, setErrors] = useState<Errors>({});
  const [useFullPage, setUseFullPage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [locked, setLocked] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [executeKey, setExecuteKey] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [saved, setSaved] = useState<{ contact: Record<string, unknown>; reference: string; token: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const caretRef = useRef<{ input: HTMLInputElement; caret: number } | null>(null);
  const payloadRef = useRef<Record<string, unknown> | null>(null);
  const pendingRef = useRef(false);
  const inFlightRef = useRef(false);
  const startedRef = useRef(false);
  const startedAtRef = useRef(0);
  const attributionRef = useRef<CampaignAttribution>({});

  useEffect(() => {
    startedAtRef.current = Date.now();
    if (isGoogleAdsJourneyActive() || readCheckpointSession(getCheckpointSessionStorage())) {
      setUseFullPage(true);
      return;
    }
    attributionRef.current = captureCampaignAttribution(window.location.search);
  }, []);

  useLayoutEffect(() => {
    const selection = caretRef.current;
    caretRef.current = null;
    if (selection && document.activeElement === selection.input) {
      selection.input.setSelectionRange(selection.caret, selection.caret);
    }
  }, [data.phone]);

  function set<K extends keyof Data>(key: K, value: Data[K]) {
    if (!startedRef.current) {
      startedRef.current = true;
      trackFunnelEvent("consultation_form_started", STEP);
    }
    setData((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): Errors {
    const next: Errors = {};
    if (!data.fullName.trim()) next.fullName = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) next.email = "Please enter a valid email address.";
    if (!isValidConsultationPhone(data.phone.trim())) next.phone = "Please enter a valid phone number.";
    if (!data.consent) next.consent = "Please provide consent so we can contact you.";
    if (!data.privatePayAck) next.privatePayAck = PRIVATE_PAY_ACKNOWLEDGEMENT_ERROR;
    return next;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || inFlightRef.current) return;
    const next = validate();
    if (Object.keys(next).length) {
      setErrors(next);
      trackFunnelEvent("consultation_form_validation_failed", STEP);
      window.setTimeout(() => {
        formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      }, 0);
      return;
    }
    setSubmitError("");
    setErrors({});
    setBusy(true);
    pendingRef.current = true;
    setExecuteKey((key) => key + 1);
  }

  async function send(turnstileToken: string) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    const [firstName, ...rest] = data.fullName.trim().replace(/\s+/g, " ").split(" ");
    // Kept between retries so the same request is never saved twice.
    payloadRef.current ||= {
      formVariant: "website",
      bookingStage: "contact",
      clientSubmissionId: crypto.randomUUID(),
      formStartedAt: startedAtRef.current,
      firstName,
      lastName: rest.join(" "),
      email: data.email.trim(),
      phone: data.phone.trim(),
      reason: data.therapyType,
      preferredTherapist: therapistForRequest(data.therapyType, data.therapist),
      notes: data.notes.trim() || undefined,
      days: CONSULTATION_DAYS,
      timeOfDay: "flexible",
      consent: data.consent,
      consentLanguage: CONSENT_TEXT,
      consentVersion: CONSENT_VERSION,
      source: "website",
      ...privatePayAcknowledgementFields(),
      funnelSessionId: getFirstPartyFunnelSessionId(),
      attribution: Object.keys(attributionRef.current).length > 0 ? attributionRef.current : undefined,
      website: data.website,
    };
    setLocked(true);
    const release = () => {
      payloadRef.current = null;
      setLocked(false);
    };
    try {
      const response = await fetch("/api/submit-intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ ...payloadRef.current, turnstileToken }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || !body?.ok) {
        if ([400, 403].includes(response.status)) release();
        throw new Error(body?.error || "Something went wrong. Please try again.");
      }
      const reference = confirmedConsultationReferenceFromResponse(body);
      if (!reference) {
        release();
        // A password manager may have filled the hidden field. Clear it so a real person can retry.
        setData((current) => ({ ...current, website: "" }));
        throw new Error("We could not confirm that your request was saved. Please try again.");
      }
      if (typeof body.continuationToken !== "string") {
        throw new Error("We could not open scheduling. Please retry; your details will not be duplicated.");
      }
      trackFunnelEvent("consultation_request_submitted", {
        ...STEP,
        funnelCompleted: true,
        submissionReference: reference,
      });
      setSaved({ contact: payloadRef.current!, reference, token: body.continuationToken });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      setResetKey((key) => key + 1);
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  }

  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });
  const handleToken = useCallback((token: string | null) => {
    if (!token || !pendingRef.current) return;
    pendingRef.current = false;
    void sendRef.current(token);
  }, []);
  const handleError = useCallback(() => {
    pendingRef.current = false;
    setBusy(false);
    setErrors((current) => ({ ...current, turnstile: "Secure verification could not finish. Please try again." }));
  }, []);

  const box = (
        <div id={card ? "book" : undefined} role={card ? "region" : undefined} aria-labelledby={card ? "book-heading" : undefined} className={card ? "vs-card vs-skin" : "rounded-[22px] bg-white p-6 sm:p-9"}>
          {card && !saved ? <h2 id="book-heading" className="vs-cardh">{heading}</h2> : null}
          {card && !saved && intro ? <p className="vs-cardp">{intro}</p> : null}
          {useFullPage ? (
            <div>
              <h3 className="font-serif text-[26px] font-medium text-ink">Request your free call</h3>
              <p className="mt-2 text-[15px] leading-7 text-ink-secondary">The form opens on the next page and takes about two minutes.</p>
              <Link href={fallbackUrl} className="btn-primary mt-6 min-h-[54px] w-full justify-center">
                Book a free consultation
                <ArrowRight size={17} className="ml-2" aria-hidden="true" />
              </Link>
            </div>
          ) : saved ? (
            <WebsiteConsultationCalendar
              contact={saved.contact}
              contactReference={saved.reference}
              continuationToken={saved.token}
              therapistPool={therapists.map(({ slug }) => slug)}
              onBooked={(reference) =>
                trackFunnelEvent("consultation_request_submitted", { ...STEP, funnelStep: 2, submissionReference: reference })
              }
            />
          ) : (
            <form ref={formRef} onSubmit={submit} noValidate>
              <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
                <label htmlFor="book-website">Website</label>
                <input
                  id="book-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="new-password"
                  data-1p-ignore="true"
                  data-bwignore="true"
                  data-form-type="other"
                  data-lpignore="true"
                  value={data.website}
                  onChange={(event) => set("website", event.target.value)}
                />
              </div>
              <fieldset disabled={busy || locked} className="min-w-0 space-y-5">
                <Field id="book-name" label="Your name" error={errors.fullName}>
                  <input id="book-name" type="text" autoComplete="name" maxLength={160} className="form-input" value={data.fullName} onChange={(event) => set("fullName", event.target.value)} aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "book-name-error" : undefined} />
                </Field>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="book-phone" label="Phone" error={errors.phone}>
                    <input
                      id="book-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      className="form-input"
                      value={data.phone}
                      onChange={(event) => {
                        const input = event.target;
                        const result = formatReferralPhone(input.value, input.selectionStart ?? input.value.length);
                        caretRef.current = { input, caret: result.caret };
                        set("phone", result.formatted);
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "book-phone-error" : undefined}
                    />
                  </Field>
                  <Field id="book-email" label="Email" error={errors.email}>
                    <input id="book-email" type="email" inputMode="email" autoComplete="email" maxLength={254} className="form-input" value={data.email} onChange={(event) => set("email", event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "book-email-error" : undefined} />
                  </Field>
                </div>
                {privacyNote ? <p className="text-[14px] leading-6 text-ink-secondary">{privacyNote}</p> : null}
                {data.therapyType === YOUTH_THERAPY ? (
                  <p className="rounded-xl bg-[#edf6f1] p-4 text-[14px] leading-6 text-ink">
                    Use your own name, phone and email. You don&apos;t need to give your child&apos;s name here. Their age is helpful.
                  </p>
                ) : null}
                <details className="vs-opt">
                  <summary>{OPTIONAL_LABEL[audience]} <span>(optional)</span></summary>
                  <div className="space-y-5 pt-4">
                <Field id="book-type" label="Who is coming?">
                  <select id="book-type" className="form-input cursor-pointer" value={data.therapyType} onChange={(event) => set("therapyType", event.target.value)}>
                    {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </Field>
                {data.therapyType !== YOUTH_THERAPY && therapists.length > 1 ? (
                  <Field id="book-therapist" label="Who would you like to talk to?">
                    <select id="book-therapist" className="form-input cursor-pointer" value={data.therapist} onChange={(event) => set("therapist", event.target.value)}>
                      <option value="flexible">No preference</option>
                      {therapists.map((therapist) => (
                        <option key={therapist.slug} value={therapist.slug}>
                          {therapist.name} ({therapist.languages.join(", ")})
                        </option>
                      ))}
                    </select>
                  </Field>
                ) : null}
                <Field id="book-notes" label="Anything we should know? (optional)">
                  <textarea id="book-notes" rows={2} maxLength={1500} className="form-input" value={data.notes} onChange={(event) => set("notes", event.target.value)} placeholder="Good times to call, preferred language, or your insurer" />
                </Field>
                  </div>
                </details>
                <div>
                  <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-[1.6] text-ink-secondary">
                    <input
                      type="checkbox"
                      checked={data.consent && data.privatePayAck}
                      onChange={(event) => {
                        set("consent", event.target.checked);
                        set("privatePayAck", event.target.checked);
                      }}
                      aria-invalid={Boolean(errors.consent || errors.privatePayAck)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-teal"
                    />
                    <span>
                      {CONSENT_TEXT} {PRIVATE_PAY_ACKNOWLEDGEMENT} See our{" "}
                      <Link href="/privacy-policy" target="_blank" className="font-medium text-teal-dark underline underline-offset-2">Privacy Policy</Link>.
                    </span>
                  </label>
                  {errors.consent || errors.privatePayAck ? <p role="alert" className="ml-8 mt-2 text-[13px] text-red-700">Please tick this box so we can call you.</p> : null}
                </div>
              </fieldset>
              <TurnstileWidget action="consultation_request" execution="execute" reserveSpace={false} executeKey={executeKey} resetKey={resetKey} onToken={handleToken} onError={handleError} />
              {errors.turnstile || submitError ? (
                <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
                  {errors.turnstile || submitError}
                </p>
              ) : null}
              <button type="submit" disabled={busy} className="btn-primary mt-6 min-h-[56px] w-full justify-center text-[16px]">
                {busy ? "Sending…" : "Get my free call"}
                {busy ? null : <ArrowRight size={18} className="ml-2" aria-hidden="true" />}
              </button>
              <p className="mt-3 text-center text-[13px] leading-5 text-ink-secondary">
                You can pick a time next. If you don&apos;t, we&apos;ll contact you within 24 hours.
              </p>
            </form>
          )}
        </div>
  );
  if (card) return box;

  return (
    <section id="book" aria-labelledby="book-heading" className="vs-book vs-skin">
      <div className="container-v grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 id="book-heading" className="font-serif text-[34px] font-medium leading-[1.1] tracking-[-0.8px] md:text-[46px]">
            {heading}
          </h2>
          <p className="mt-4 max-w-[460px] text-[16.5px] leading-7 ">{intro}</p>
          <ul className="mt-7 space-y-3 text-[15.5px] leading-6 ">
            {["20 minutes by phone, at no cost", "No doctor's referral needed", "Ask about fit, fees and insurance"].map((item) => (
              <li key={item} className="flex items-start gap-3">
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[15.5px]">
            Rather talk first? Call{" "}
            <a href={CLINIC_CONTACT.phoneHref} className="whitespace-nowrap font-semibold underline underline-offset-4">
              {CLINIC_CONTACT.phoneDisplay}
            </a>
          </p>
        </div>

        {box}
      </div>
    </section>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-medium text-ink">{label}</label>
      {children}
      {error ? <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] text-red-700">{error}</p> : null}
    </div>
  );
}
