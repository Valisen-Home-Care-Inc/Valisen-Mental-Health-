"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Download, Lock } from "lucide-react";
import TurnstileWidget from "@/components/TurnstileWidget";
import {
  CONTACT_METHODS,
  EMPTY_OHIP_WAITLIST,
  OHIP_REQUIRED_CONSENT,
  OHIP_WAITLIST_ACTION,
  REFERRAL_STATUSES,
  validateOhipWaitlist,
  type OhipWaitlistErrors,
  type OhipWaitlistFields,
} from "@/lib/ohipWaitlist";
import { formatReferralPhone } from "@/lib/phoneFormatting";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

type Availability = "checking" | "open" | "closed";
type TextKey = "fullName" | "email" | "phone";

const inputClass =
  "mt-1.5 block min-h-12 w-full rounded-xl border border-black/15 bg-white px-4 text-[15px] text-ink shadow-sm transition placeholder:text-ink-hint focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25 aria-[invalid=true]:border-[#B4412B]";

/** `privateConsultationHref` is set only while private therapy has no waitlist. */
export default function OhipWaitlistForm({ privateConsultationHref = null }: { privateConsultationHref?: string | null }) {
  const [availability, setAvailability] = useState<Availability>("checking");
  const [fields, setFields] = useState<OhipWaitlistFields>(EMPTY_OHIP_WAITLIST);
  const [errors, setErrors] = useState<OhipWaitlistErrors>({});
  const [message, setMessage] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [withdrawalToken, setWithdrawalToken] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const submissionId = useRef<string | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const success = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/ohip-waitlist", { cache: "no-store" })
      .then((response) => response.json())
      .then((body: { open?: boolean }) => active && setAvailability(body.open ? "open" : "closed"))
      .catch(() => active && setAvailability("closed"));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (done) success.current?.focus();
  }, [done]);

  function update<K extends keyof OhipWaitlistFields>(key: K, value: OhipWaitlistFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || availability !== "open") return;
    setMessage("");
    const validation = validateOhipWaitlist(fields);
    if (!validation.ok) {
      setErrors(validation.errors);
      setMessage("Please review the highlighted fields.");
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    if (!token) {
      setMessage("Please wait for the security check to finish, then submit again.");
      return;
    }
    setBusy(true);
    submissionId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/ohip-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: submissionId.current,
          fields: validation.data,
          requiredConsentVersion: OHIP_REQUIRED_CONSENT.version,
          turnstileToken: token,
          website: honeypot.current?.value || "",
        }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        errors?: OhipWaitlistErrors;
        withdrawalToken?: string | null;
      };
      if (!response.ok || !body.ok) {
        if (body.errors) setErrors(body.errors);
        setMessage(body.error || `Something went wrong. Please try again or call ${CLINIC_CONTACT.phoneDisplay}.`);
        setToken(null);
        setResetKey((key) => key + 1);
        requestAnimationFrame(() => summary.current?.focus());
        return;
      }
      setWithdrawalToken(body.withdrawalToken || null);
      setFields(EMPTY_OHIP_WAITLIST);
      setDone(true);
    } catch {
      setMessage(`We could not reach the server. Your entries are still here; please try again or call ${CLINIC_CONTACT.phoneDisplay}.`);
      setToken(null);
      setResetKey((key) => key + 1);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const withdrawHref = withdrawalToken ? `/ohip-psychotherapy/withdraw#t=${withdrawalToken}` : null;
    return (
      <div ref={success} tabIndex={-1} className="rounded-[24px] border border-teal/25 bg-white p-6 shadow-[0_18px_50px_rgba(16,57,58,0.08)] focus:outline-none md:p-8" role="status">
        <CheckCircle2 className="text-teal" size={30} aria-hidden="true" />
        <h3 className="mt-4 font-serif text-[28px] leading-tight text-ink">You’re on the waitlist.</h3>
        <p className="mt-3 text-[15px] leading-7 text-ink-secondary">
          Your registration has been received. This is not a physician referral and does not book an appointment.
          We’ll contact you by your preferred method when appointments become available.
        </p>
        <div className="mt-6 rounded-2xl bg-canvas p-5">
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-teal-dark">Your next step</p>
          <p className="mt-2 text-[15px] leading-7 text-ink">
            Ask a physician to send Valisen a referral. Our intake process for this pathway requires one.
          </p>
          <Link
            href="/ohip-psychotherapy/referral-instructions"
            className="btn-primary mt-4 min-h-12 gap-2 text-[14px] no-underline"
          >
            <Download size={16} aria-hidden="true" />
            Referral instructions for your physician
          </Link>
        </div>
        {withdrawHref ? (
          <div className="mt-6 border-t border-hairline pt-5 text-[13.5px] leading-6 text-ink-secondary">
            <p className="font-semibold text-ink">Your private link</p>
            <p className="mt-1">
              Use it any time to unsubscribe from messages about private therapy or to leave the waitlist. We’ve also sent it
              to your email with your confirmation. If it doesn’t arrive in a few minutes, check your spam folder.
            </p>
            <a href={withdrawHref} className="mt-2 inline-block break-all font-semibold text-teal underline underline-offset-4">
              Manage or withdraw my registration
            </a>
          </div>
        ) : null}
        {privateConsultationHref ? (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-teal/20 bg-teal-xlight/50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] leading-6 text-ink">
              <span className="font-semibold">Prefer not to wait?</span> There’s no waitlist for private therapy right now.
              It’s a separate, fee-based service and won’t affect your place here.
            </p>
            <Link href={privateConsultationHref} className="btn-outline min-h-11 shrink-0 px-5 text-[13.5px] no-underline">
              Book a free consultation
            </Link>
          </div>
        ) : null}
      </div>
    );
  }

  const closed = availability === "closed";
  const errorFor = (key: keyof OhipWaitlistFields) =>
    errors[key] ? (
      <span id={`ohip-error-${key}`} className="mt-1.5 block text-[13px] font-medium text-[#B4412B]">
        {errors[key]}
      </span>
    ) : null;
  const described = (key: keyof OhipWaitlistFields, hint?: string) =>
    [errors[key] ? `ohip-error-${key}` : null, hint].filter(Boolean).join(" ") || undefined;

  const textField = (key: TextKey, label: string, type: "text" | "email" | "tel", autoComplete: string) => (
    <div>
      <label htmlFor={`ohip-${key}`} className="text-[14px] font-semibold text-ink">
        {label} <span aria-hidden="true" className="text-[#B4412B]">*</span>
      </label>
      <input
        id={`ohip-${key}`}
        name={key}
        type={type}
        inputMode={type === "tel" ? "tel" : undefined}
        autoComplete={autoComplete}
        required
        maxLength={key === "email" ? 254 : 120}
        placeholder={type === "tel" ? "(613) 555-0123" : undefined}
        value={fields[key]}
        disabled={closed}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={described(key)}
        className={inputClass}
        onChange={(event) => {
          if (type !== "tel") return update(key, event.target.value);
          update(key, formatReferralPhone(event.target.value, event.target.value.length).formatted);
        }}
      />
      {errorFor(key)}
    </div>
  );

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-labelledby="waitlist-heading"
      className="rounded-[24px] border border-black/[0.07] bg-white p-5 shadow-[0_18px_50px_rgba(16,57,58,0.08)] sm:p-7 md:p-8"
    >
      {closed ? (
        <div className="mb-6 rounded-2xl border border-gold/40 bg-gold-light/60 p-4 text-[14px] leading-6 text-ink" role="status">
          <strong>Online registration isn’t open yet.</strong> We’re finishing the secure setup for this form. To be
          added to the waitlist now, call{" "}
          <a href={CLINIC_CONTACT.phoneHref} className="font-semibold text-teal-dark underline">
            {CLINIC_CONTACT.phoneDisplay}
          </a>
          .
        </div>
      ) : null}

      <div ref={summary} tabIndex={-1} aria-live="polite" className="focus:outline-none">
        {message ? (
          <p className="mb-5 rounded-xl bg-[#FBEAE6] px-4 py-3 text-[14px] font-medium text-[#8A2E1D]">{message}</p>
        ) : null}
      </div>

      <fieldset disabled={closed || busy} className="grid gap-5">
        <legend className="sr-only">Your contact details</legend>
        {textField("fullName", "Full name", "text", "name")}
        <div className="grid gap-5 sm:grid-cols-2">
          {textField("email", "Email", "email", "email")}
          {textField("phone", "Phone", "tel", "tel")}
        </div>

        <fieldset aria-describedby={described("contactMethod")}>
          <legend className="text-[14px] font-semibold text-ink">
            Preferred contact method <span aria-hidden="true" className="text-[#B4412B]">*</span>
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {CONTACT_METHODS.map((option) => (
              <label
                key={option.value}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-[14.5px] transition ${
                  fields.contactMethod === option.value ? "border-teal bg-teal-xlight/50" : "border-black/15 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="contactMethod"
                  value={option.value}
                  checked={fields.contactMethod === option.value}
                  onChange={() => update("contactMethod", option.value)}
                  className="h-4 w-4 accent-teal"
                />
                {option.label}
              </label>
            ))}
          </div>
          {errorFor("contactMethod")}
        </fieldset>

        <div>
          <label htmlFor="ohip-referralStatus" className="text-[14px] font-semibold text-ink">
            Physician referral status <span aria-hidden="true" className="text-[#B4412B]">*</span>
          </label>
          <select
            id="ohip-referralStatus"
            name="referralStatus"
            required
            value={fields.referralStatus}
            aria-invalid={Boolean(errors.referralStatus)}
            aria-describedby={described("referralStatus")}
            onChange={(event) => update("referralStatus", event.target.value as OhipWaitlistFields["referralStatus"])}
            className={inputClass}
          >
            <option value="">Select one</option>
            {REFERRAL_STATUSES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errorFor("referralStatus")}
        </div>

        <label className="flex gap-3 text-[14px] leading-6 text-ink">
          <input
            type="checkbox"
            checked={fields.ontarioResident}
            onChange={(event) => update("ontarioResident", event.target.checked)}
            aria-invalid={Boolean(errors.ontarioResident)}
            aria-describedby={described("ontarioResident")}
            className="mt-1 h-5 w-5 shrink-0 accent-teal"
          />
          <span>
            I live in Ontario. <span aria-hidden="true" className="text-[#B4412B]">*</span>
            {errorFor("ontarioResident")}
          </span>
        </label>

        <div className="rounded-2xl bg-canvas p-4 sm:p-5">
          <label className="flex gap-3 text-[13.5px] leading-6 text-ink">
            <input
              type="checkbox"
              checked={fields.requiredConsent}
              onChange={(event) => update("requiredConsent", event.target.checked)}
              aria-invalid={Boolean(errors.requiredConsent)}
              aria-describedby={described("requiredConsent")}
              className="mt-1 h-5 w-5 shrink-0 accent-teal"
            />
            <span>
              {OHIP_REQUIRED_CONSENT.text}
              {errorFor("requiredConsent")}
            </span>
          </label>
        </div>

        <div className="hidden" aria-hidden="true">
          <label>
            Website
            <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        {availability === "open" ? (
          <TurnstileWidget action={OHIP_WAITLIST_ACTION} onToken={setToken} resetKey={resetKey} />
        ) : null}

        <button type="submit" className="btn-primary min-h-[52px] w-full text-[15px] font-semibold" disabled={closed || busy || availability === "checking"}>
          {busy ? "Saving your registration…" : "Join the OHIP waitlist"}
        </button>
        <p className="flex items-start gap-2 text-[12.5px] leading-5 text-ink-hint">
          <Lock size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Encrypted in transit and at rest. Never shared with advertisers or analytics tools. See the privacy notice
            on this page and our{" "}
            <Link href="/privacy-policy" className="text-teal-dark underline">
              privacy policy
            </Link>
            .
          </span>
        </p>
      </fieldset>
    </form>
  );
}
