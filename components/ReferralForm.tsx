"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import TurnstileWidget from "@/components/TurnstileWidget";
import { getReferralTherapists, EMPTY_REFERRAL, REFERRAL_ACTION, REFERRAL_CONSENT, REFERRAL_CONSENT_VERSION, validateReferral, type ReferralErrors, type ReferralFields } from "@/lib/referrals";
import { getVerifiedLanguages } from "@/lib/therapists";
import { clinic } from "@/lib/clinic";
import { formatReferralPhone } from "@/lib/phoneFormatting";
import styles from "@/app/referrals/referrals.module.css";

export default function ReferralForm({ enabled, initialTherapist }: { enabled: boolean; initialTherapist?: string }) {
  const [fields, setFields] = useState<ReferralFields>(() => ({ ...EMPTY_REFERRAL, therapist: getReferralTherapists().some(t => t.slug === initialTherapist) ? initialTherapist! : "flexible" }));
  const [errors, setErrors] = useState<ReferralErrors>({});
  const [message, setMessage] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState("");
  const submissionId = useRef<string | null>(null);
  const submitting = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  function update<K extends keyof ReferralFields>(key: K, value: ReferralFields[K]) {
    setFields(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  }
  function field(key: Exclude<keyof ReferralFields, "consent">, label: string, type = "text", required = true) {
    return <div className={styles.field}>
      <label htmlFor={`ref-${key}`}>{label}{required ? " *" : " (optional)"}</label>
      <input id={`ref-${key}`} name={key} type={type} inputMode={type === "tel" ? "tel" : undefined} placeholder={type === "tel" ? "(613) 555-0123" : undefined} value={fields[key]} required={required} maxLength={200} autoComplete="off" aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `error-${key}` : undefined} onChange={e => {
        if (type !== "tel") { update(key, e.target.value); return; }
        const input = e.target;
        const result = formatReferralPhone(input.value, input.selectionStart ?? input.value.length);
        update(key, result.formatted);
        requestAnimationFrame(() => {
          if (document.activeElement === input) input.setSelectionRange(result.caret, result.caret);
        });
      }} />
      {errors[key] && <span className={styles.error} id={`error-${key}`}>{errors[key]}</span>}
    </div>;
  }
  function select(key: "contactMethod" | "language" | "therapist", label: string, options: { value: string; label: string }[]) {
    return <div className={styles.field}>
      <label htmlFor={`ref-${key}`}>{label} *</label>
      <select id={`ref-${key}`} name={key} value={fields[key]} required aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `error-${key}` : undefined} onChange={e => update(key, e.target.value)}>
        {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {errors[key] && <span className={styles.error} id={`error-${key}`}>{errors[key]}</span>}
    </div>;
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!enabled || submitting.current) return;
    setMessage("");
    const validation = validateReferral(fields);
    if (!validation.ok) {
      setErrors(validation.errors);
      setMessage("Please review the highlighted fields before submitting.");
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    if (!token) { setMessage("Please complete the security verification before submitting."); return; }
    submitting.current = true;
    setBusy(true);
    submissionId.current ??= crypto.randomUUID();
    try {
      const response = await fetch("/api/referrals", {
        method: "POST", headers: { "Content-Type": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(25_000),
        body: JSON.stringify({ fields: validation.data, submissionId: submissionId.current, consentVersion: REFERRAL_CONSENT_VERSION, turnstileToken: token, website: honeypot.current?.value || "" }),
      });
      const body = await response.json() as { ok?: boolean; error?: string; errors?: ReferralErrors };
      if (!response.ok || body.ok !== true) {
        setErrors(body.errors || {});
        setMessage(body.error || "We could not confirm receipt. Please try again or call us.");
        requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      } else {
        setFields({ ...EMPTY_REFERRAL });
        setReceipt(submissionId.current);
        requestAnimationFrame(() => result.current?.focus());
      }
    } catch {
      setMessage("We could not confirm receipt. Your entries are still here. Please retry or call " + clinic.phone + ".");
    } finally {
      setBusy(false); submitting.current = false; setToken(null); setResetKey(current => current + 1);
    }
  }

  if (receipt) return <div className={styles.success} ref={result} tabIndex={-1} role="status">
    <span className={styles.eyebrow}>Referral received</span>
    <h3>Thank you for referring your patient.</h3>
    <p>Save your referral reference for follow-up by phone. <strong>VR-{receipt}</strong></p>
    <p>The Valisen team will review the referral and contact the patient using their preferred method to discuss clinician fit and availability.</p>
    <p>An appointment has not yet been booked. This referral does not authorize clinical updates to the referring provider.</p>
    <button className={styles.button} type="button" onClick={() => { setReceipt(""); submissionId.current = null; }}>Refer another patient</button>
  </div>;

  return <form ref={form} className={styles.form} onSubmit={submit} noValidate aria-label="Healthcare provider referral" data-private="true" data-hj-suppress>
    {!enabled && <div className={styles.notice} role="status"><strong>Online referrals are not yet available.</strong> Please call <a href={clinic.phoneHref}>{clinic.phone}</a> for secure referral instructions. Do not send patient information by ordinary email.</div>}
    <p className={styles.formIntro}>Fields marked * are required. Share only what is needed to coordinate care. Do not include health card numbers, clinical records or urgent requests.</p>
    <fieldset disabled={!enabled || busy}>
      <legend><span>01</span> Referring provider</legend>
      <div className={styles.formGrid}>
        {field("providerName", "Provider name")}{field("providerRole", "Professional title / role")}
        {field("organization", "Clinic / organization")}{field("providerPhone", "Provider phone", "tel")}
      </div>
    </fieldset>
    <fieldset disabled={!enabled || busy}>
      <legend><span>02</span> Patient information</legend>
      <div className={styles.formGrid}>
        {field("patientName", "Patient name")}
        {select("contactMethod", "Preferred contact method", [{ value: "phone", label: "Phone" }, { value: "email", label: "Email" }])}
        {fields.contactMethod === "phone" ? field("patientPhone", "Patient phone", "tel") : field("patientEmail", "Patient email", "email")}
      </div>
      <p className={styles.hint}>Provide contact details the patient has agreed Valisen may use.</p>
    </fieldset>
    <fieldset disabled={!enabled || busy}>
      <legend><span>03</span> Referral details</legend>
      <div className={styles.formGrid}>
        {select("language", "Preferred language", ["No preference", ...getVerifiedLanguages(getReferralTherapists())].map(s => ({ value: s, label: s })))}
        {select("therapist", "Therapist preference", [{ value: "flexible", label: "No preference / help with matching" }, ...getReferralTherapists().map(t => ({ value: t.slug, label: t.name }))])}
      </div>
    </fieldset>
    <div className={styles.honeypot} aria-hidden="true"><label htmlFor="ref-website">Website</label><input id="ref-website" ref={honeypot} tabIndex={-1} autoComplete="off" /></div>
    <label className={styles.consent}>
      <input id="ref-consent" type="checkbox" checked={fields.consent} disabled={!enabled || busy} required onChange={e => update("consent", e.target.checked)} aria-invalid={Boolean(errors.consent)} aria-describedby="error-consent referral-privacy" />
      <span>{REFERRAL_CONSENT} *</span>
    </label>
    <p id="error-consent" className={styles.error}>{errors.consent}</p>
    <p id="referral-privacy" className={styles.hint}>Authorized clinic staff review the contact details in the restricted referral queue. To share clinical records, contact the referral team for a secure clinical channel. Read our <Link href="/referrals/privacy-policy">Privacy Policy</Link>.</p>
    {enabled && <TurnstileWidget action={REFERRAL_ACTION} onToken={setToken} resetKey={resetKey} />}
    {message && <p role="alert" className={styles.errorMessage}>{message}</p>}
    <div className={styles.formBottom}><button type="submit" className={styles.button} disabled={!enabled || busy}>{busy ? "Submitting referral…" : "Submit Referral"}<span aria-hidden="true">→</span></button><span>No appointment is booked at this stage.</span></div>
  </form>;
}
