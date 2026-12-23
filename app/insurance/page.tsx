import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import CTASection from "@/components/CTASection";
import InsuranceDirectBilling from "@/components/InsuranceDirectBilling";
import InsuranceDirectory from "@/components/InsuranceDirectory";
import TherapistFeeTable from "@/components/TherapistFeeTable";
import TrackedLink from "@/components/TrackedLink";
import { JANE_BOOKING_URL, MATCHING_CTA_LABEL, getConsultationRequestUrl } from "@/lib/intake";
import { DIRECT_BILLING_PROVIDERS, directBillingProviderNames, directBillingSentence, getInsurer } from "@/lib/insuranceProviders";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { CURRENT_THERAPIST_SESSION_PRICE, THERAPY_PRICE_RANGE, formatTherapySession, getAcceptingTherapists } from "@/lib/therapists";

const DIRECT_BILLERS = directBillingProviderNames();

/** Labels every request from this page, so the CRM can count them. */
const BOOKING_URL = getConsultationRequestUrl(null, "insurance");

export const metadata: Metadata = pageMetadata({
  path: "/insurance",
  title: "Insurance & Extended Benefits for Therapy in Ottawa | Valisen",
  description:
    `How extended health benefits cover therapy with psychotherapists and social workers, when we can bill ${DIRECT_BILLERS} directly, and what to ask your insurer.`,
  absoluteTitle: true,
});

// Worked example only. Uses the standard fee and an 80% plan to show the arithmetic.
const EXAMPLE_FEE = CURRENT_THERAPIST_SESSION_PRICE;
const EXAMPLE_PERCENT = 80;
const EXAMPLE_PAID = (EXAMPLE_FEE * EXAMPLE_PERCENT) / 100;

const STEPS = [
  {
    title: "Check your plan",
    body: "Look in your benefits booklet or portal, or call your insurer. Confirm which designations are covered and your yearly maximum.",
  },
  {
    title: "Have your session and pay",
    body: "You'll know the fee before you book. After the session, we give you an official receipt with your therapist's full name, designation and registration number, plus the session date and amount.",
  },
  {
    title: "Send in your claim",
    body: "Submit the receipt through your insurer's website or app. They pay you back for whatever your plan covers.",
  },
];

/** Yearly PSHCP limit on combined psychological services, before the 80% is applied. */
const PSHCP_LIMIT = 5000;
const PSHCP_FACTS = [
  { label: "Eligible providers", value: "Psychologists, psychotherapists, social workers, and counsellors the plan accepts" },
  { label: "What it pays", value: "80% of reasonable and customary charges" },
  {
    label: "Yearly limit",
    value: `$${PSHCP_LIMIT.toLocaleString("en-CA")} in combined expenses, so up to $${((PSHCP_LIMIT * 80) / 100).toLocaleString("en-CA")} back. At $${EXAMPLE_FEE} a session, that's about ${Math.floor(PSHCP_LIMIT / EXAMPLE_FEE)} sessions.`,
  },
  { label: "Prescription", value: "Not needed" },
  { label: "Claim deadline", value: "December 31 of the year after your session" },
];

const QUESTIONS = [
  "Does my plan cover Registered Psychotherapists (RP), Registered Social Workers (RSW), or both?",
  "If my therapist is an RP (Qualifying), are they covered too?",
  "What is my yearly maximum, and how much of it is left?",
  "When does my benefit year restart?",
  "Do you pay a percentage of each session, or up to a set amount?",
  "Do I need a doctor's referral or pre-approval before you'll reimburse me?",
  "Are online sessions covered the same way as in-person ones?",
  "For couples therapy, whose plan does the claim go through?",
  "If I'm also on a partner's plan, can I claim the rest there, and which plan do I use first?",
  "Does my plan let my therapist bill you directly and be paid by you?",
];

const CANADA_LIFE = getInsurer("canada-life");
const PSHCP = getInsurer("canada-life-pshcp");
const MANULIFE = getInsurer("manulife");
const GREENSHIELD = getInsurer("greenshield");
const UNCONFIRMED_NAMES = [CANADA_LIFE, MANULIFE, GREENSHIELD]
  .filter((insurer) => insurer.status !== "active")
  .map((insurer) => insurer.displayName);

const FAQS: { q: string; a: string; link?: { before: string; href: string; label: string } }[] = [
  {
    q: "Is therapy covered by insurance in Ottawa?",
    a: "Often, at least in part. Many extended health plans in Ontario cover sessions with a Registered Psychotherapist or Registered Social Worker, but each plan sets its own rules and limits. Only your insurer can confirm what yours includes.",
  },
  {
    q: "Do you bill insurance companies directly?",
    a: `Valisen offers direct billing with ${DIRECT_BILLERS} for eligible private psychotherapy services. Eligibility depends on your plan, your therapist's designation and the insurer's requirements, and you pay any amount that isn't covered. We also have access to TELUS Health eClaims and are confirming more insurers one at a time. For any insurer we can't bill yet, we provide official receipts you can submit yourself.`,
  },
  {
    q: "Can I use direct billing with every Valisen therapist?",
    a: `Not necessarily. It depends on your therapist's designation and on what your plan allows.${DIRECT_BILLING_PROVIDERS.some((insurer) => insurer.awaitingTherapists.length > 0) ? " Some of our newer therapists are still being added to insurers' provider lists." : ""} Tell us your insurer when you book and we'll let you know whether direct billing is an option.`,
  },
  {
    q: "Can I use Canada Life for online therapy?",
    a: `Yes, if your Canada Life plan covers online sessions with a Registered Psychotherapist or Registered Social Worker. Canada Life plans differ from one employer to the next, so check yours first. ${directBillingSentence(CANADA_LIFE)}`,
  },
  {
    q: "Do you offer direct billing for federal government employees?",
    a: `Many federal public servants have the Public Service Health Care Plan (PSHCP), which Canada Life runs. ${directBillingSentence(PSHCP)} Either way, the plan pays 80% of eligible costs and you pay the rest.`,
  },
  {
    q: "Can I use Manulife benefits for psychotherapy?",
    a: `Yes, if your Manulife plan covers your therapist's designation. Ask Manulife about Registered Psychotherapists and Registered Social Workers separately, because a plan can include one and not the other. ${directBillingSentence(MANULIFE)}`,
  },
  {
    q: "Can I use my insurance for virtual therapy in Ontario?",
    a: "Often, if your plan covers your therapist's designation, but some plans have their own rules for online care. All Valisen sessions are online, so ask your insurer whether virtual sessions are covered the same way as in-person ones.",
  },
  {
    q: "Does my insurance cover an RP (Qualifying)?",
    a: "It depends on your plan. An RP (Qualifying) is registered with the College of Registered Psychotherapists of Ontario and practises under clinical supervision. Some plans cover them and others only cover a fully registered RP, so use the exact title when you ask. Ask us about direct billing too, because it may not be the same as for an RP.",
  },
  {
    q: "What if my plan doesn't cover the full fee?",
    a: "You pay the difference. That includes anything above your plan's yearly maximum or per-session limit, and any claim your insurer declines.",
    link: { before: "You may also be able to", href: "/faq/tax-deductible-therapy", label: "claim therapy as a medical expense" },
  },
  {
    q: "What happens if my insurer declines a claim?",
    a: "You're responsible for the session fee. Ask your insurer for the reason, since it may be something you can fix, such as a missing detail. If something on our receipt or claim needs correcting, tell us and we'll look into it.",
  },
  {
    q: "What if my insurance company isn't listed?",
    a: "You can still see a Valisen therapist. If your plan covers their designation, pay for your session and send in our official receipt. Tell us your insurer when you book and we'll check whether direct billing is possible.",
  },
  {
    q: "Do I need a doctor's referral?",
    a: "You don't need a referral to see a Valisen therapist. Some plans ask for one before they'll reimburse you, so check before your first paid session.",
  },
  {
    q: "Can we claim couples therapy?",
    a: "It depends on your plans. Some cover couples sessions and some don't. Ask your insurer how to submit the claim, and let us know before the session if you need the receipt set up a certain way.",
  },
  {
    q: "Does OHIP cover therapy at Valisen?",
    a: "No. OHIP doesn't cover private sessions with our Registered Psychotherapists and Registered Social Workers. It can cover psychotherapy provided by a physician. Valisen is preparing that service, and you can join its waitlist.",
  },
];

const INSURANCE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    // Includes the follow-up link sentence, so this matches the visible answer word for word.
    acceptedAnswer: { "@type": "Answer", text: faq.link ? `${faq.a} ${faq.link.before} ${faq.link.label}.` : faq.a },
  })),
};

const BREADCRUMBS = breadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Insurance and direct billing", path: "/insurance" },
]);

const H2 = "font-serif text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-ink md:text-[42px]";
const INLINE_LINK = "font-semibold text-teal-dark underline underline-offset-2 hover:text-teal";

function RequestNote({ dark = false, className = "" }: { dark?: boolean; className?: string }) {
  return (
    <p className={`text-[13px] leading-[1.6] ${dark ? "text-canvas/75" : "text-ink-secondary"} ${className}`}>
      Free 20-minute phone call. Send a short request, then choose a time or let us contact you. Already a client?{" "}
      <TrackedLink
        href={JANE_BOOKING_URL}
        event="jane_booking_clicked"
        page="sitewide"
        placement="consultation_secondary"
        newTab
        className={`font-semibold underline underline-offset-2 ${dark ? "text-canvas" : "text-teal-dark hover:text-teal"}`}
      >
        Book on Jane
      </TrackedLink>
      .
    </p>
  );
}

export default function InsurancePage() {
  const acceptingTherapists = getAcceptingTherapists().filter((therapist) => therapist.jurisdictions.includes("Ontario"));

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(INSURANCE_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(BREADCRUMBS) }} />
      <NavBar bookingHref={BOOKING_URL} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-canvas">
        <div
          className="pointer-events-none absolute -right-80 -top-40 h-[700px] w-[700px] rounded-full bg-teal/[0.08] blur-[140px]"
          aria-hidden="true"
        />
        <div className="container-v relative z-10 py-16 md:py-24">
          <div className="max-w-[780px]">
            <h1 className="mb-6 font-serif text-[40px] font-medium leading-[1.05] tracking-[-1.5px] text-ink md:text-v3xl">
              Using insurance for therapy in{" "}
              <span className="italic text-teal">Ottawa and Ontario</span>
            </h1>
            <p className="max-w-[640px] text-[16px] leading-[1.7] text-ink-secondary">
              Many extended health plans pay for part or all of a session with a Registered Psychotherapist or
              Registered Social Worker. You can claim it back with our receipt, or, if you have an
              eligible plan with {DIRECT_BILLERS}, we can bill your insurer for you.
              We&apos;re also confirming direct billing with more insurers, so ask us about yours.
            </p>
            <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <Link href={BOOKING_URL} className="btn-primary">
                {MATCHING_CTA_LABEL} <span aria-hidden="true" className="ml-1.5">&rarr;</span>
              </Link>
              <TrackedLink
                href="tel:613-707-0333"
                event="phone_clicked"
                page="sitewide"
                placement="hero_phone"
                className="btn-outline"
              >
                Call 613-707-0333
              </TrackedLink>
            </div>
            <RequestNote className="mt-4 max-w-[520px]" />
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-1 text-[15px]">
              <a href="#find-your-insurer" className={`${INLINE_LINK} py-2`}>Find my insurer</a>
              <a href="#direct-billing" className={`${INLINE_LINK} py-2`}>{DIRECT_BILLING_PROVIDERS.length === 1 ? `I have ${DIRECT_BILLERS}` : "Direct billing"}</a>
              <a href="#pshcp" className={`${INLINE_LINK} py-2`}>I&apos;m a federal employee</a>
              {acceptingTherapists.length > 0 && (
                <a href="#insurance-therapists" className={`${INLINE_LINK} py-2`}>Meet our therapists</a>
              )}
            </div>
          </div>
        </div>
      </section>

      <InsuranceDirectory bookingHref={BOOKING_URL} />

      <InsuranceDirectBilling id="direct-billing" showGuideLink={false} guide bookingHref={BOOKING_URL} />

      {acceptingTherapists.length > 0 && (
        <section id="insurance-therapists" className="scroll-mt-20 border-y border-hairline bg-white py-12 md:py-16" aria-labelledby="insurance-therapists-heading">
          <div className="container-v">
            <div className="max-w-[720px]">
              <h2 id="insurance-therapists-heading" className={H2}>
                Find a therapist who fits your benefits
              </h2>
              <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
                Meet our therapists accepting new clients for virtual therapy across Ontario.
                Compare their professional designations with the providers your plan covers.
                Coverage and direct billing depend on your individual plan and therapist.
              </p>
            </div>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {acceptingTherapists.map((therapist) => {
                // The existing square avatars cut off part of these two faces.
                // Reframe their original portraits locally without changing other pages.
                const portraitStyle = therapist.slug === "ryann-simpson"
                  ? { objectPosition: "center top", transform: "scale(1.5)", transformOrigin: "50% 28%" }
                  : therapist.slug === "tim-kahtava"
                    ? { objectPosition: "center", transform: "scale(1.35)", transformOrigin: "58% 73%" }
                    : undefined;
                const portrait = portraitStyle
                  ? therapist.photo || therapist.avatar
                  : therapist.avatar || therapist.photo;
                return (
                  <li key={therapist.slug} className="flex flex-col rounded-card border border-hairline bg-canvas/40 p-5">
                    <div className="flex items-start gap-3">
                      <div className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-teal-xlight">
                        {portrait ? (
                          <Image
                            src={portrait}
                            alt=""
                            fill
                            sizes="80px"
                            className="object-cover object-top"
                            style={portraitStyle ?? (!therapist.avatar && therapist.photoPosition ? { objectPosition: therapist.photoPosition } : undefined)}
                          />
                        ) : (
                          <span className="text-xl font-semibold text-teal-dark" aria-hidden="true">{therapist.initials}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-serif text-[21px] font-medium leading-tight text-ink">
                          <Link href={therapist.profileUrl} className="hover:text-teal-dark">{therapist.name}</Link>
                        </h3>
                        <p className="mt-1 text-[13px] leading-5 text-ink-secondary">{therapist.credentialSummary}</p>
                        <p className="mt-1 text-[12px] font-medium text-teal-dark">{therapist.languages.join(" · ")}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-[13.5px] leading-6 text-ink-secondary">
                      {therapist.specialties.slice(0, 3).join(" · ")}
                    </p>
                    <p className="mt-3 text-[14px] font-semibold text-ink">Individual session: {formatTherapySession(therapist)}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5">
                      <TrackedLink
                        href={getConsultationRequestUrl(therapist.slug, "insurance")}
                        event="consultation_request_clicked"
                        page="sitewide"
                        placement="comparison"
                        therapistId={therapist.slug}
                        ariaLabel={`Book a free consultation with ${therapist.name}`}
                        className="btn-primary justify-center px-4 py-3 text-[13px]"
                      >
                        Book free consultation
                      </TrackedLink>
                      <Link href={therapist.profileUrl} className={`${INLINE_LINK} py-2 text-[13px]`}>
                        View profile
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-[13.5px] leading-6 text-ink-secondary">
              All consultations are free 20-minute phone calls. If your plan only covers certain designations, confirm eligibility with your insurer before your first paid session.
            </p>
          </div>
        </section>
      )}

      {/* Reimbursement */}
      <section id="other-insurers" className="scroll-mt-20 bg-canvas py-16 md:py-24" aria-labelledby="reimbursement-heading">
        <div className="container-v">
          <div className="max-w-[680px]">
            <h2 id="reimbursement-heading" className={H2}>
              How reimbursement works with other insurers
            </h2>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              If we can&apos;t bill your insurer directly, you pay for the session and claim it back.
            </p>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              For now, this is how it works if you&apos;re with {[...UNCONFIRMED_NAMES, "any other insurer"].join(", ").replace(/, (?=[^,]*$)/, " or ")} we
              haven&apos;t confirmed for direct billing. Whether you&apos;re covered depends on your own plan, not only the insurer.
            </p>
          </div>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-card border-[0.5px] border-hairline bg-white p-7">
                <span className="font-serif text-[26px] leading-none text-teal" aria-hidden="true">{index + 1}</span>
                <h3 className="mt-4 font-serif text-[21px] font-medium text-ink">{step.title}</h3>
                <p className="mt-2 text-[14.5px] leading-[1.65] text-ink-secondary">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-card border border-teal/20 bg-teal/[0.06] px-6 py-5 text-[15px] leading-7 text-teal-dark">
            <strong className="font-semibold">For example:</strong> if a session is ${EXAMPLE_FEE} and your plan pays{" "}
            {EXAMPLE_PERCENT}%, you&apos;d get ${EXAMPLE_PAID} back and pay ${EXAMPLE_FEE - EXAMPLE_PAID} yourself,
            until you reach your yearly maximum. Your own plan&apos;s numbers will be different.
          </div>
        </div>
      </section>

      {/* Federal public service plan. Recheck these figures against the linked pages every six months. */}
      <section id="pshcp" className="scroll-mt-20 bg-canvas pb-16 md:pb-24" aria-labelledby="pshcp-heading">
        <div className="container-v grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-16">
          <div className="max-w-[680px] space-y-4 text-[15.5px] leading-7 text-ink-secondary">
            <h2 id="pshcp-heading" className={H2}>
              Using the Public Service Health Care Plan
            </h2>
            <p>
              Many federal employees in Ottawa have the Public Service Health Care Plan (PSHCP), which Canada Life
              runs. It lists psychotherapists and social workers as eligible providers for psychological services. It
              pays 80% of eligible costs, on up to $5,000 of combined expenses per calendar year. You don&apos;t need
              a prescription.
            </p>
            <p>
              For example, if a ${EXAMPLE_FEE} session is fully eligible, the plan would pay ${EXAMPLE_PAID} and you
              would pay ${EXAMPLE_FEE - EXAMPLE_PAID}, until you reach the yearly limit. Canada Life decides what it
              considers a reasonable charge. If a fee is higher than that, you pay the difference.
            </p>
            <p>
              {PSHCP.status === "active" ? (
                <>
                  We can send eligible PSHCP claims to Canada Life for you, so you pay your share of the fee.
                  Canada Life sometimes pays the member instead of the clinic. If that happens, you pay us the full
                  fee and keep the reimbursement.
                </>
              ) : (
                <>
                  For now, plan to pay Valisen first, then send your receipt to the plan. Canada Life accepts PSHCP
                  claims from psychotherapists and social workers through TELUS Health eClaims, but we haven&apos;t
                  confirmed this for our clinic yet. Ask us when you book.
                </>
              )}
            </p>
            <p>
              All our sessions are online. The plan says some virtual services are eligible, so confirm your own
              coverage with Canada Life at <a href="tel:1-855-415-4414" className={INLINE_LINK}>1-855-415-4414</a>{" "}
              before you book, especially if your therapist is an RP (Qualifying).
            </p>
            <div className="flex flex-col items-start gap-x-6 gap-y-3 pt-2 sm:flex-row sm:items-center">
              <TrackedLink
                href={BOOKING_URL}
                event="consultation_request_clicked"
                page="sitewide"
                placement="consultation_primary"
                className="btn-primary"
              >
                Book a free 20-minute consultation
              </TrackedLink>
              {acceptingTherapists.length > 0 && (
                <a href="#insurance-therapists" className={`${INLINE_LINK} py-2 text-[15px]`}>See therapists and designations</a>
              )}
            </div>
          </div>
          <div className="rounded-card border-[0.5px] border-hairline bg-white p-7 sm:p-8">
            <h3 className="font-serif text-[22px] font-medium leading-tight text-ink">PSHCP psychological services</h3>
            <dl className="mt-4">
              {PSHCP_FACTS.map((fact) => (
                <div key={fact.label} className="grid gap-1 border-t border-black/[0.08] py-3.5 sm:grid-cols-[150px_1fr] sm:gap-5">
                  <dt className="text-[14px] font-semibold leading-6 text-teal-dark">{fact.label}</dt>
                  <dd className="text-[14.5px] leading-6 text-ink">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t border-black/[0.08] pt-4 text-[13.5px] leading-6 text-ink-secondary">
              Plan details checked December 2026. Sources:{" "}
              <a href="https://www.canada.ca/en/treasury-board-secretariat/services/benefit-plans/health-care-plan/information-notices/improvements-changes-public-service-health-care-plan.html" className={INLINE_LINK}>
                Treasury Board
              </a>
              ,{" "}
              <a href="https://pshcp.ca/benefits/extended-health-provision/medical-practitioners-benefit/" className={INLINE_LINK}>
                PSHCP
              </a>{" "}
              and the{" "}
              <a href="https://www.canadalife.com/content/dam/rfp/welcome-sites/pshcp/PSHCP-member-booklet.pdf" className={INLINE_LINK}>
                member booklet
              </a>
              . Valisen isn&apos;t affiliated with the Government of Canada, the PSHCP or Canada Life.
            </p>
          </div>
        </div>
      </section>

      {/* Designations and fees */}
      <section className="bg-white py-16 md:py-24" aria-labelledby="designation-heading">
        <div className="container-v grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <h2 id="designation-heading" className={H2}>
              Match your plan to a therapist
            </h2>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              Insurers pay based on your therapist&apos;s designation. If your plan lists only social workers or only
              psychotherapists, choose a therapist with that designation before you book.
              Not sure what the letters mean? See{" "}
              <Link href="/faq/rp-vs-rsw" className={INLINE_LINK}>the difference between an RP and an RSW</Link>.
            </p>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              Individual sessions are {THERAPY_PRICE_RANGE}. See{" "}
              <Link href="/faq/therapy-cost-ottawa" className={INLINE_LINK}>what therapy costs in Ottawa</Link>{" "}
              or <Link href="/therapists" className={INLINE_LINK}>compare therapists</Link> by specialty and language.
            </p>
          </div>
          <div>
            <TherapistFeeTable showCollege bookingSource="insurance" />
            <p className="mt-4 text-[13.5px] leading-6 text-ink-secondary">
              Every therapist listed is registered with CRPO or OCSWSSW. You can look them up on their
              college&apos;s public register.
            </p>
            <div className="mt-6 rounded-card border border-teal/20 bg-teal/[0.06] p-6 sm:p-7">
              <p className="font-serif text-[22px] font-medium leading-tight text-ink">
                Found someone your plan may cover?
              </p>
              <p className="mt-2 text-[15px] leading-7 text-ink-secondary">
                Start with a free 20-minute call. You can ask about fit, fees and receipts before you pay for anything.
              </p>
              <Link href={BOOKING_URL} className="btn-primary mt-5">{MATCHING_CTA_LABEL}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Questions for the insurer */}
      <section className="bg-canvas py-16 md:py-24" aria-labelledby="ask-heading">
        <div className="container-v">
          <div className="max-w-[680px]">
            <h2 id="ask-heading" className={H2}>
              What to ask your insurer
            </h2>
            <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
              A five-minute call before your first paid session can save you from a surprise bill. Read more about{" "}
              <Link href="/faq/does-insurance-cover-therapy" className={INLINE_LINK}>what to check in your benefits plan</Link>{" "}
              and{" "}
              <Link href="/faq/which-plans-cover-rps" className={INLINE_LINK}>which plans cover Registered Psychotherapists</Link>.
            </p>
          </div>
          <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
            {QUESTIONS.map((question) => (
              <li key={question} className="border-t border-black/[0.08] py-4 text-[15px] leading-7 text-ink">
                {question}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16 md:py-24" aria-labelledby="insurance-faq-heading">
        <div className="container-v max-w-[860px]">
          <h2 id="insurance-faq-heading" className={H2}>
            Common insurance questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group rounded-card border-[0.5px] border-hairline bg-white p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-vlg font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span className="shrink-0 text-teal transition-transform duration-200 group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-[15px] leading-[1.7] text-ink-secondary">{faq.a}</p>
                {faq.link ? (
                  <p className="mt-2 text-[15px] leading-[1.7] text-ink-secondary">
                    {faq.link.before} <Link href={faq.link.href} className={INLINE_LINK}>{faq.link.label}</Link>.
                  </p>
                ) : null}
              </details>
            ))}
          </div>
          <div className="mt-8 rounded-card border border-teal/20 bg-teal/[0.06] p-6 sm:p-7">
            <p className="font-serif text-[22px] font-medium leading-tight text-ink">Still not sure about your benefits?</p>
            <p className="mt-2 text-[15px] leading-7 text-ink-secondary">
              Tell us your insurer on the request form and we&apos;ll go over your options on the call. Please leave out
              policy and member numbers.
            </p>
            <TrackedLink
              href={BOOKING_URL}
              event="consultation_request_clicked"
              page="sitewide"
              placement="final_primary"
              className="btn-primary mt-5"
            >
              Find out how to use your insurance
            </TrackedLink>
          </div>
          <p className="mt-8 text-[15px] leading-7 text-ink-secondary">
            Looking for OHIP-covered care?{" "}
            <Link href="/ohip-psychotherapy" className={INLINE_LINK}>Join the physician psychotherapy waitlist</Link>.
          </p>
        </div>
      </section>

      <CTASection
        dark
        href={BOOKING_URL}
        note={<RequestNote dark className="mx-auto mt-4 max-w-[520px]" />}
        headline="Talk to a therapist first, for free"
        subtext="The 20-minute phone consultation costs nothing and doesn't use your benefits. Bring your insurance questions."
      />
      <Footer />
    </main>
  );
}
