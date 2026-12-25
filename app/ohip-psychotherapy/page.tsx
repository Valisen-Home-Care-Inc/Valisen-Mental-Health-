import Link from "next/link";
import { ArrowRight, Check, FileText, Minus, PhoneCall, ShieldCheck, Stethoscope, X } from "lucide-react";
import CrisisNote from "@/components/CrisisNote";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import OhipWaitlistForm from "@/components/ohip/OhipWaitlistForm";
import PrivateWhileYouWait, { privateTherapyAvailability } from "@/components/ohip/PrivateWhileYouWait";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { CLINIC_CONTACT, OHIP_PATHWAY_PATH } from "@/lib/siteConfig";
import { THERAPY_PRICE_RANGE } from "@/lib/therapists";

export const metadata = pageMetadata({
  path: OHIP_PATHWAY_PATH,
  title: "OHIP-Covered Psychotherapy in Ontario: Waitlist | Valisen",
  description:
    "Join Valisen’s waitlist for physician-provided psychotherapy that can be insured by OHIP for eligible Ontario residents. Learn how referrals work and what to expect.",
  absoluteTitle: true,
  keywords: [
    "OHIP covered psychotherapy",
    "OHIP covered therapy Ontario",
    "OHIP therapist Ottawa",
    "physician psychotherapy Ontario",
    "free psychotherapy OHIP",
    "virtual OHIP psychotherapy",
  ],
});

const JOURNEY = [
  {
    title: "Learn how the pathway works",
    body: "Physician psychotherapy is a different service from private therapy. This page explains who provides it, how it’s covered and what our referral process involves.",
  },
  {
    title: "Join the secure waitlist",
    body: "Share your name, contact details and where you are with a referral. No health card number or medical history is needed at this stage.",
  },
  {
    title: "Get the referral instructions",
    body: "Our intake process for this pathway requires a physician referral. You’ll get clear instructions to share with your physician.",
  },
  {
    title: "Your physician sends the referral",
    body: "Your physician faxes the referral to Valisen. You can download or print the instructions to bring to your appointment.",
  },
  {
    title: "We contact you when appointments open",
    body: "Valisen coordinates the referral and reaches out by your preferred method once appointments become available.",
  },
];

const COMPARISON: Array<{ label: string; ohip: string; private: string }> = [
  {
    label: "Who provides it",
    ohip: "A physician (medical doctor)",
    private: "A Registered Psychotherapist or Registered Social Worker",
  },
  {
    label: "Cost to you",
    ohip: "Insured by OHIP for eligible Ontario residents when requirements are met",
    private: `Private fee (${THERAPY_PRICE_RANGE}); may be covered by extended health benefits, with direct billing to ${directBillingProviderNames()} for eligible services`,
  },
  {
    label: "Referral",
    ohip: "Required by Valisen’s intake process for this pathway",
    private: "Not needed — book a free consultation directly",
  },
  {
    label: "Availability",
    ohip: "Waitlist now; appointments not yet available",
    private: "Clinicians accepting new clients, no waitlist",
  },
];

const IS_NOT = [
  "A physician referral — your physician still needs to send one",
  "A booked appointment or an estimated start date",
  "A confirmation that you are eligible for OHIP coverage",
];

const FAQS = [
  {
    q: "Is psychotherapy covered by OHIP?",
    a: "OHIP can cover psychotherapy when it is provided by a physician to an eligible, insured Ontario resident. Psychotherapy from Registered Psychotherapists, Registered Social Workers and psychologists in private practice is not covered by OHIP, though extended health benefits may help pay for it.",
  },
  {
    q: "Will I pay anything for OHIP-covered psychotherapy?",
    a: "Insured services are billed to OHIP for eligible patients, so you are not charged for them. If any part of a service is not insured, we will explain it before your appointment. We cannot confirm eligibility or coverage until your referral and intake are reviewed.",
  },
  {
    q: "Do I need a referral?",
    a: "For this pathway at Valisen, yes. Our intake process requires a referral from a physician. Other clinics may use different processes. Private psychotherapy at Valisen does not require a referral.",
  },
  {
    q: "How long is the wait?",
    a: "Appointments are not available yet, so we cannot estimate a start date. Everyone on the waitlist will be contacted when appointments open. Joining early does not guarantee an appointment date.",
  },
  {
    q: "Will appointments be virtual?",
    a: "Valisen currently provides care virtually across Ontario. Appointment details for this pathway, including format, will be confirmed when appointments open.",
  },
  {
    q: "Can I get support sooner?",
    a: "If you would like to start now, Valisen’s private psychotherapy has no waitlist. It is fee-based and not covered by OHIP. Choosing it is up to you and does not affect your place on this waitlist.",
  },
  {
    q: "How do I leave the waitlist or change my preferences?",
    a: `After registering, you’ll receive a private link to unsubscribe from messages about private therapy or to leave the waitlist. You can also call ${CLINIC_CONTACT.phoneDisplay} or email ${CLINIC_CONTACT.email}.`,
  },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function OhipPsychotherapyPage() {
  return (
    <main className="overflow-x-clip bg-canvas">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(FAQ_SCHEMA) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "OHIP-covered psychotherapy", path: OHIP_PATHWAY_PATH },
          ])),
        }}
      />
      <NavBar />

      {/* ── Hero ───────────────────────────────────────── */}
      <section className="relative border-b border-hairline bg-[#F2F0EA]">
        <div className="container-v grid gap-10 py-14 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
          <div className="reveal-up">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal-dark">
              OHIP-covered psychotherapy · Ontario
            </p>
            <h1 className="mt-4 max-w-[680px] font-serif text-[40px] font-medium leading-[1.05] tracking-[-0.01em] text-ink md:text-[60px]">
              Psychotherapy with a physician, insured by OHIP.
            </h1>
            <p className="mt-6 max-w-[600px] text-[17px] leading-8 text-ink-secondary">
              Valisen is preparing to offer physician-provided psychotherapy, which can be covered by OHIP for eligible
              Ontario residents. Join the waitlist now and we’ll guide you through the referral step, then contact you
              when appointments open.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#waitlist" className="btn-primary min-h-[52px] gap-2 px-7 text-[15px] font-semibold no-underline">
                Join the waitlist
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a href="#referral" className="btn-outline min-h-[52px] px-7 text-[15px] no-underline">
                How referrals work
              </a>
            </div>
          </div>

          <aside className="reveal-up rounded-[24px] border border-black/[0.07] bg-white p-6 shadow-[0_18px_50px_rgba(16,57,58,0.07)] md:p-7" aria-label="Current status">
            <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-ink-hint">Where things stand</p>
            <dl className="mt-4 divide-y divide-hairline">
              <StatusRow label="Waitlist" value="Open for registration" tone="positive" />
              <StatusRow label="Appointments" value="Not yet available" />
              <StatusRow label="Referral" value="Physician referral required by our intake" />
              <StatusRow label="Health card number" value="Not collected at this stage" />
            </dl>
            <p className="mt-5 text-[13px] leading-6 text-ink-secondary">
              Joining doesn’t guarantee OHIP eligibility, coverage, treatment or an appointment date.
            </p>
          </aside>
        </div>
      </section>

      {/* ── Two services ───────────────────────────────── */}
      <section className="py-16 md:py-24" aria-labelledby="compare-heading">
        <div className="container-v">
          <div className="max-w-[720px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal">Two different services</p>
            <h2 id="compare-heading" className="mt-3 font-serif text-[34px] font-medium leading-[1.1] text-ink md:text-[46px]">
              OHIP physician psychotherapy is not the same as private therapy.
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-ink-secondary">
              Both are psychotherapy. What differs is who provides it, how it’s paid for and how you get started.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-[22px] border border-black/[0.08] bg-white">
            <div className="hidden grid-cols-[0.8fr_1fr_1fr] border-b border-hairline bg-[#F7F6F2] text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-hint md:grid">
              <span className="px-6 py-4" />
              <span className="flex items-center gap-2 px-6 py-4 text-teal-dark">
                <Stethoscope size={15} aria-hidden="true" /> OHIP physician psychotherapy
              </span>
              <span className="px-6 py-4">Private psychotherapy</span>
            </div>
            {COMPARISON.map((row) => (
              <div key={row.label} className="grid border-b border-hairline last:border-b-0 md:grid-cols-[0.8fr_1fr_1fr]">
                <p className="px-5 pt-5 text-[13px] font-semibold text-ink md:px-6 md:py-5">{row.label}</p>
                <p className="px-5 pt-2 text-[14.5px] leading-6 text-ink md:px-6 md:py-5">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-dark md:hidden">OHIP physician</span>
                  {row.ohip}
                </p>
                <p className="px-5 pb-5 pt-3 text-[14.5px] leading-6 text-ink-secondary md:px-6 md:py-5">
                  <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-hint md:hidden">Private</span>
                  {row.private}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[13px] leading-6 text-ink-hint">
            Private psychotherapy is not covered by OHIP and is a separate service from this waitlist.
          </p>
          <PrivateWhileYouWait />
        </div>
      </section>

      {/* ── Journey ────────────────────────────────────── */}
      <section className="border-y border-hairline bg-white py-16 md:py-24" aria-labelledby="journey-heading">
        <div className="container-v grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal">The pathway</p>
            <h2 id="journey-heading" className="mt-3 font-serif text-[34px] font-medium leading-[1.1] text-ink md:text-[44px]">
              From waitlist to first appointment.
            </h2>
            <div className="mt-8 rounded-[20px] bg-canvas p-6">
              <p className="text-[14px] font-semibold text-ink">Joining the waitlist is not:</p>
              <ul className="mt-3 space-y-2.5">
                {IS_NOT.map((item) => (
                  <li key={item} className="flex gap-3 text-[14px] leading-6 text-ink-secondary">
                    <X size={16} className="mt-1 shrink-0 text-[#B4412B]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <ol className="relative space-y-0">
            {JOURNEY.map((step, index) => (
              <li key={step.title} className="relative grid grid-cols-[48px_1fr] gap-5 pb-9 last:pb-0">
                {index < JOURNEY.length - 1 ? (
                  <span className="absolute left-[23px] top-12 h-[calc(100%-48px)] w-px bg-teal/20" aria-hidden="true" />
                ) : null}
                <span className="grid h-12 w-12 place-items-center rounded-full border border-teal/25 bg-teal-xlight/60 font-serif text-[18px] text-teal-dark">
                  {index + 1}
                </span>
                <div className="pt-2">
                  <h3 className="text-[18px] font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-7 text-ink-secondary">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Waitlist form ──────────────────────────────── */}
      <section id="waitlist" className="scroll-mt-24 py-16 md:py-24" aria-labelledby="waitlist-heading">
        <div className="container-v grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal">Waitlist registration</p>
            <h2 id="waitlist-heading" className="mt-3 font-serif text-[34px] font-medium leading-[1.1] text-ink md:text-[44px]">
              Join the OHIP psychotherapy waitlist.
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-ink-secondary">
              It takes about a minute. We only ask for what we need to keep your place and reach you.
            </p>
            <div id="privacy-notice" className="mt-8 space-y-4 rounded-[20px] border border-black/[0.07] bg-white p-6 text-[14px] leading-6 text-ink-secondary">
              <p className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                <ShieldCheck size={17} className="text-teal" aria-hidden="true" /> Privacy notice
              </p>
              <p>
                <strong className="text-ink">Why we collect it:</strong> to administer the waitlist, coordinate your
                physician referral, contact you about appointments for this service, and tell you about Valisen’s private
                psychotherapy services, which are not covered by OHIP.
              </p>
              <p>
                <strong className="text-ink">What we collect:</strong> name, email, phone, preferred contact method,
                referral status and your consent choices. No health card number, symptoms or medical history.
              </p>
              <p>
                <strong className="text-ink">How it’s protected:</strong> encrypted in transit and at rest, visible only
                to authorized Valisen staff, and never sent to analytics, advertising or session-recording tools.
              </p>
              <p>
                <strong className="text-ink">Your choices:</strong> unsubscribe from private-service messages or leave the waitlist at any
                time, and ask to see or correct your information. Records are kept only as long as needed for this
                purpose and then securely deleted.
              </p>
            </div>
          </div>
          <OhipWaitlistForm privateConsultationHref={privateTherapyAvailability().accepting.length > 0 ? MATCHING_FORM_URL : null} />
        </div>
      </section>

      {/* ── Referral instructions ─────────────────────── */}
      <section id="referral" className="scroll-mt-24 bg-[#123F40] py-16 text-white md:py-24" aria-labelledby="referral-heading">
        <div className="container-v grid gap-12 lg:grid-cols-2">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal-light">Physician referral</p>
            <h2 id="referral-heading" className="mt-3 font-serif text-[34px] font-medium leading-[1.1] md:text-[44px]">
              What to ask your physician.
            </h2>
            <p className="mt-4 max-w-[540px] text-[16px] leading-7 text-white/75">
              Valisen’s intake process for this pathway requires a referral from a physician. Share the instructions
              below with your family physician or another physician you see.
            </p>
            <Link
              href="/ohip-psychotherapy/referral-instructions"
              className="mt-8 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-[#123F40] no-underline shadow-lg transition hover:-translate-y-px"
            >
              <FileText size={17} aria-hidden="true" />
              Open printable instructions
            </Link>
          </div>
          <div className="rounded-[22px] border border-white/15 bg-white/[0.06] p-6 md:p-8">
            <ol className="space-y-5 text-[15px] leading-7 text-white/85">
              <li className="flex gap-4">
                <Check size={18} className="mt-1.5 shrink-0 text-teal-light" aria-hidden="true" />
                <span>Ask for a referral to <strong className="text-white">Valisen Mental Health — OHIP physician psychotherapy</strong>.</span>
              </li>
              <li className="flex gap-4">
                <Check size={18} className="mt-1.5 shrink-0 text-teal-light" aria-hidden="true" />
                <span>
                  Your physician faxes it to <strong className="whitespace-nowrap text-white">{CLINIC_CONTACT.faxDisplay}</strong>.
                </span>
              </li>
              <li className="flex gap-4">
                <Check size={18} className="mt-1.5 shrink-0 text-teal-light" aria-hidden="true" />
                <span>Let us know when it’s been sent. We’ll match it to your waitlist registration.</span>
              </li>
              <li className="flex gap-4">
                <Minus size={18} className="mt-1.5 shrink-0 text-white/50" aria-hidden="true" />
                <span className="text-white/65">
                  Our OceanMD eReferral is for private psychotherapy only. Please don’t use it for this pathway.
                </span>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* ── No family physician ───────────────────────── */}
      <section className="py-16 md:py-24" aria-labelledby="no-physician-heading">
        <div className="container-v">
          <div className="max-w-[720px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal">No family physician?</p>
            <h2 id="no-physician-heading" className="mt-3 font-serif text-[34px] font-medium leading-[1.1] text-ink md:text-[44px]">
              You still have options.
            </h2>
          </div>
          <div className="mt-10 grid gap-px overflow-hidden rounded-[22px] border border-black/[0.08] bg-black/[0.08] md:grid-cols-2 lg:grid-cols-4">
            <Option
              title="Health Care Connect"
              body="Ontario’s program that helps people without a family doctor or nurse practitioner find one."
              link={{ href: "https://www.ontario.ca/page/find-family-doctor-or-nurse-practitioner", label: "ontario.ca" }}
            />
            <Option
              title="Walk-in or virtual clinic"
              body="A physician at a walk-in or virtual walk-in clinic may be able to discuss a referral with you."
            />
            <Option
              title="Health811"
              body="Call 811 for free, confidential health advice and help finding services near you, any time."
              link={{ href: "https://health811.ontario.ca", label: "health811.ontario.ca" }}
            />
            <Option
              title="Talk to us"
              body="Join the waitlist and select “I do not currently have a family physician.” We can talk through next steps."
              link={{ href: CLINIC_CONTACT.phoneHref, label: CLINIC_CONTACT.phoneDisplay }}
            />
          </div>
        </div>
      </section>

      {/* ── FAQ ───────────────────────────────────────── */}
      <section className="border-t border-hairline bg-white py-16 md:py-24" aria-labelledby="ohip-faq-heading">
        <div className="container-v grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <h2 id="ohip-faq-heading" className="font-serif text-[34px] font-medium leading-[1.1] text-ink md:text-[44px]">
              Questions about OHIP psychotherapy
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-ink-secondary">
              Something not covered here? Call{" "}
              <a href={CLINIC_CONTACT.phoneHref} className="font-semibold text-teal-dark">{CLINIC_CONTACT.phoneDisplay}</a>.
            </p>
          </div>
          <div className="divide-y divide-hairline border-y border-hairline">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-[16.5px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-black/10 text-teal transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 max-w-[680px] text-[15px] leading-7 text-ink-secondary">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-canvas py-10">
        <div className="container-v flex flex-col items-start gap-4 rounded-[20px] border border-black/[0.07] bg-white p-6 md:flex-row md:items-center md:justify-between">
          <p className="flex items-start gap-3 text-[14px] leading-6 text-ink">
            <PhoneCall size={18} className="mt-0.5 shrink-0 text-[#B4412B]" aria-hidden="true" />
            <span>
              <strong>Need help right now?</strong> This waitlist is not monitored as an emergency service.
            </span>
          </p>
          <CrisisNote />
        </div>
      </section>

      <Footer />
    </main>
  );
}

function StatusRow({ label, value, tone }: { label: string; value: string; tone?: "positive" }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3.5">
      <dt className="text-[13px] text-ink-hint">{label}</dt>
      <dd className={`text-right text-[14px] font-semibold ${tone === "positive" ? "text-teal-dark" : "text-ink"}`}>{value}</dd>
    </div>
  );
}

function Option({ title, body, link }: { title: string; body: string; link?: { href: string; label: string } }) {
  const external = link?.href.startsWith("http");
  return (
    <div className="flex flex-col bg-white p-6">
      <h3 className="text-[17px] font-semibold text-ink">{title}</h3>
      <p className="mt-2 flex-1 text-[14px] leading-6 text-ink-secondary">{body}</p>
      {link ? (
        <a
          href={link.href}
          className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-semibold text-teal-dark underline-offset-4 hover:underline"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {link.label}
          {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
          <ArrowRight size={14} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
