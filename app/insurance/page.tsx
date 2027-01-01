import type { Metadata } from "next";
import Link from "next/link";
import CostCheck from "@/components/site/CostCheck";
import FederalPlan from "@/components/site/FederalPlan";
import InsurerStrips from "@/components/site/InsurerStrips";
import InsurerToggle from "@/components/site/InsurerToggle";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { DIRECT_BILLING_FAQ } from "@/components/site/LiveCopy";
import { BookPill, CallPill, Closing, Dropdowns, Hero, Pairs, PriceNote, Questions, type Faq } from "@/components/site/ui";
import { directBillingProviderNames, directBillingSentence, getInsurer, INSURERS, DIRECT_BILLING_PROVIDERS, type Insurer } from "@/lib/insuranceProviders";
import { getConsultationRequestUrl } from "@/lib/intake";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { CURRENT_THERAPIST_SESSION_PRICE, THERAPY_PRICE_RANGE, getAcceptingTherapists, joinList } from "@/lib/therapists";

const DIRECT_BILLERS = directBillingProviderNames();

/** Labels every request from this page, so the CRM can count them. */
const BOOKING_URL = getConsultationRequestUrl(null, "insurance");

export const metadata: Metadata = pageMetadata({
  path: "/insurance",
  title: "Psychotherapy Insurance & Extended Benefits in Ottawa | Valisen",
  description:
    "Use extended health benefits for psychotherapy in Ottawa and Ontario. Direct billing for eligible Sun Life, Canada Life and PSHCP plans, or a receipt to claim.",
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

const TO_ASK = [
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
const MEDAVIE = getInsurer("medavie-blue-cross");
const RECEIPT_NAMES = [GREENSHIELD, MEDAVIE]
  .filter((insurer) => insurer.status !== "active")
  .map((insurer) => insurer.displayName);

type Question = { q: string; a: string; link?: { before: string; href: string; label: string } };
const FAQS: Question[] = [
  {
    q: "Is therapy covered by insurance in Ottawa?",
    a: "Often, at least in part. Many extended health plans in Ontario cover sessions with a Registered Psychotherapist or Registered Social Worker, but each plan sets its own rules and limits. Only your insurer can confirm what yours includes.",
  },
  {
    q: "Do you bill insurance companies directly?",
    a: `Valisen offers direct billing with ${DIRECT_BILLERS} for eligible private psychotherapy services. Eligibility depends on your plan, your therapist's designation and the insurer's requirements, and you pay any amount that isn't covered. We bill Sun Life through its own system and the other insurers through TELUS Health eClaims. For any insurer we can't bill, we provide official receipts you can submit yourself.`,
  },
  {
    q: "Can I use direct billing with every Valisen therapist?",
    a: `Not necessarily. It depends on your therapist's designation and on what your plan allows.${DIRECT_BILLING_PROVIDERS.some((insurer) => insurer.awaitingTherapists.length > 0) ? " Some of our newer therapists are still being added to Sun Life's provider list." : ""} Tell us your insurer when you book and we'll let you know whether direct billing is an option.`,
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

const QUESTIONS: Faq[] = FAQS.slice(1).map((faq) => ({
  question: faq.q,
  answer: <p>{faq.a}{faq.link ? <> {faq.link.before} <Link href={faq.link.href} className="vs-link">{faq.link.label}</Link>.</> : null}</p>,
}));

const active = INSURERS.filter((insurer) => insurer.status === "active");
const names = (insurers: readonly Insurer[]) => joinList(insurers.map((insurer) => insurer.displayName));
const COMMON = active.filter((insurer) => insurer.priority);
const MORE = active.filter((insurer) => !insurer.priority && insurer.activeDesignations.length > 1).sort((a, b) => a.listName.localeCompare(b.listName, "en"));
const SOCIAL_WORK_ONLY = active.filter((insurer) => insurer.activeDesignations.join() === "RSW");
const PSYCHOTHERAPY_ONLY = active.filter((insurer) => insurer.activeDesignations.join() === "RP");
const PENDING = INSURERS.filter((insurer) => insurer.status === "pending");
const RECEIPTS = INSURERS.filter((insurer) => insurer.status === "receipt" || insurer.status === "unsupported");

/** The full guide, folded up. Insurers come from lib/insuranceProviders.ts. */
const GUIDE: Faq[] = [
  {
    question: "The short answers",
    answer: (
      <Pairs
        items={[
          { title: "Can I use my benefits?", body: "Many plans cover Registered Psychotherapists, Registered Social Workers or both. Your own plan has the final say." },
          { title: "Can Valisen send the claim?", body: `Yes, for eligible plans with ${DIRECT_BILLERS}. If we can't bill it directly, you pay for the session, then send in our official receipt to be reimbursed.` },
          { title: "Which therapist should I choose?", body: "One whose designation is on your plan." },
          { title: "What to do next", body: "Book a free call and tell us your insurer. We'll let you know your options before you pay for anything." },
        ]}
      />
    ),
  },
  {
    question: "Complete list of insurers and exceptions",
    answer: (
      <>
        <p>We bill Sun Life through its own system and the other insurers through TELUS Health eClaims. For eligible plans, we send the claim after your session and you pay whatever your plan doesn&apos;t cover.</p>
        <ul>{COMMON.map((insurer) => <li key={insurer.id}>{insurer.listName}</li>)}</ul>
        <p><strong>More plans and benefit administrators.</strong> We also bill these through TELUS Health eClaims, for eligible plans: {names(MORE)}.</p>
        {SOCIAL_WORK_ONLY.length > 0 ? <p>{names(SOCIAL_WORK_ONLY)}: direct billing for sessions with a social worker only.</p> : null}
        {PSYCHOTHERAPY_ONLY.length > 0 ? <p>{names(PSYCHOTHERAPY_ONLY)}: direct billing for sessions with a psychotherapist only.</p> : null}
        {PENDING.length > 0 ? <p>{names(PENDING)}: ask us before your first paid session.</p> : null}
        {RECEIPTS.length > 0 ? <p>{names(RECEIPTS)}: we don&apos;t bill these directly. You can claim with our receipt.</p> : null}
        <p>Valisen isn&apos;t affiliated with or endorsed by these companies. Being listed here doesn&apos;t mean your plan covers therapy.</p>
      </>
    ),
  },
  DIRECT_BILLING_FAQ,
  {
    question: "How reimbursement works with other insurers",
    answer: (
      <>
        <p>
          If we can&apos;t bill your insurer directly, you pay for the session and claim it back. This is how it works {RECEIPT_NAMES.length > 0 ? <>if you&apos;re with {RECEIPT_NAMES.join(" or ")}, or </> : null}if
          your plan doesn&apos;t allow direct billing. Whether you&apos;re covered depends on your own plan, not only the insurer.
        </p>
        <Pairs items={STEPS} />
        <p>
          <strong>For example:</strong> if a session is ${EXAMPLE_FEE} and your plan pays {EXAMPLE_PERCENT}%, you&apos;d get ${EXAMPLE_PAID} back and pay ${EXAMPLE_FEE - EXAMPLE_PAID} yourself, until you
          reach your yearly maximum. Your own plan&apos;s numbers will be different.
        </p>
      </>
    ),
  },
  {
    question: "Using the Public Service Health Care Plan",
    answer: (
      <>
        <p>
          Many federal employees in Ottawa have the Public Service Health Care Plan (PSHCP), which Canada Life runs. It lists psychotherapists and social workers as eligible providers for
          psychological services. It pays 80% of eligible costs, on up to $5,000 of combined expenses per calendar year. You don&apos;t need a prescription.
        </p>
        <p>
          For example, if a ${EXAMPLE_FEE} session is fully eligible, the plan would pay ${EXAMPLE_PAID} and you would pay ${EXAMPLE_FEE - EXAMPLE_PAID}, until you reach the yearly limit. Canada Life
          decides what it considers a reasonable charge. If a fee is higher than that, you pay the difference.
        </p>
        {PSHCP.status === "active" ? (
          <p>
            We can send eligible PSHCP claims to Canada Life for you, so you pay your share of the fee. Canada Life sometimes pays the member instead of the clinic. If that happens, you pay us the full
            fee and keep the reimbursement.
          </p>
        ) : null}
        <p>
          All our sessions are online. The plan says some virtual services are eligible, so confirm your own coverage with Canada Life at{" "}
          <a href="tel:1-855-415-4414" className="vs-link">1-855-415-4414</a> before you book, especially if your therapist is an RP (Qualifying).
        </p>
        <h3 className="vs-pt">PSHCP psychological services</h3>
        <Pairs items={PSHCP_FACTS.map((fact) => ({ title: fact.label, body: fact.value }))} />
        <p>
          Plan details checked December 2026. Sources:{" "}
          <a href="https://www.canada.ca/en/treasury-board-secretariat/services/benefit-plans/health-care-plan/information-notices/improvements-changes-public-service-health-care-plan.html" className="vs-link">Treasury Board</a>,{" "}
          <a href="https://pshcp.ca/benefits/extended-health-provision/medical-practitioners-benefit/" className="vs-link">PSHCP</a> and the{" "}
          <a href="https://www.canadalife.com/content/dam/rfp/welcome-sites/pshcp/PSHCP-member-booklet.pdf" className="vs-link">member booklet</a>. Valisen isn&apos;t affiliated with the Government of
          Canada, the PSHCP or Canada Life.
        </p>
      </>
    ),
  },
  {
    question: "Match your plan to a therapist",
    answer: (
      <>
        <p>
          Insurers pay based on your therapist&apos;s designation. If your plan lists only social workers or only psychotherapists, choose a therapist with that designation before you book. Not sure what
          the letters mean? See <Link href="/faq/rp-vs-rsw" className="vs-link">the difference between an RP and an RSW</Link>.
        </p>
        <p>
          Individual sessions are {THERAPY_PRICE_RANGE}. See <Link href="/faq/therapy-cost-ottawa" className="vs-link">what therapy costs in Ottawa</Link> or{" "}
          <Link href="/therapists" className="vs-link">compare therapists</Link> by specialty and language.
        </p>
        <p>Every therapist listed is registered with CRPO or OCSWSSW. You can look them up on their college&apos;s public register.</p>
      </>
    ),
  },
  {
    question: "What to ask your insurer",
    answer: (
      <>
        <p>
          A five-minute call before your first paid session can save you from a surprise bill. Read more about{" "}
          <Link href="/faq/does-insurance-cover-therapy" className="vs-link">what to check in your benefits plan</Link> and{" "}
          <Link href="/faq/which-plans-cover-rps" className="vs-link">which plans cover Registered Psychotherapists</Link>.
        </p>
        <ul>{TO_ASK.map((question) => <li key={question}>{question}</li>)}</ul>
      </>
    ),
  },
];

export default function InsurancePage() {
  const therapists = getAcceptingTherapists().filter((therapist) => therapist.jurisdictions.includes("Ontario"));
  return (
    <SiteShell bookingHref={BOOKING_URL} sticky={<StickyBook label="Book a free call" href={BOOKING_URL} />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(INSURANCE_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(BREADCRUMBS) }} />

      <Hero title="Using insurance for therapy in Ottawa and Ontario" size="md" lead={`Many extended health plans pay for part or all of a session with a Registered Psychotherapist or Registered Social Worker. We bill ${DIRECT_BILLERS} directly for eligible plans, so you only pay what your plan doesn't cover. For anyone else, you can claim it back with our receipt.`}>
        <div className="vs-sec vs-stack m" id="find-your-insurer" style={{ paddingTop: 0, paddingBottom: 56 }}>
          <div className="vs-stack s"><h2 className="vs-h3">Find your insurance provider</h2><p className="vs-p">Choose your insurer to see whether we can bill it for you, which therapists to look at and what to do next.</p></div>
          <InsurerToggle bookingHref={BOOKING_URL} openLabel="Find your insurer" closeLabel="Close the list">
            <BookPill href={BOOKING_URL} look="line" placement="hero_primary" />
          </InsurerToggle>
          <PriceNote />
        </div>
        <InsurerStrips />
        <div style={{ height: 56 }} />
      </Hero>

      <CostCheck bookingHref={BOOKING_URL} />

      <section className="vs-light" aria-labelledby="coverage-ottawa">
        <div className="vs-sec vs-duo">
          <h2 id="coverage-ottawa" className="vs-h2">{FAQS[0].q}</h2>
          <div className="vs-stack s">
            <p className="vs-lead">{FAQS[0].a}</p>
            <p className="vs-p s">
              Individual sessions are {THERAPY_PRICE_RANGE}. See{" "}
              <Link href="/faq/therapy-cost-ottawa" className="vs-link">therapy costs in Ottawa and Ontario</Link> or{" "}
              <a href="#pshcp" className="vs-link">Public Service Health Care Plan (PSHCP) coverage</a>.
            </p>
          </div>
        </div>
      </section>

      <section id="direct-billing" aria-labelledby="direct-billing-heading">
        <div className="vs-sec vs-duo">
          <h2 id="direct-billing-heading" className="vs-h2">Insurers we bill directly</h2>
          <div className="vs-stack s">
            <p className="vs-lead">We bill Sun Life through its own system and other participating insurers—including Canada Life (and PSHCP), Manulife and Desjardins—through TELUS Health eClaims.</p>
            <p className="vs-p">For eligible plans, Valisen submits the claim after your session and you pay whatever your plan doesn&apos;t cover. Eligibility depends on your specific plan and your therapist&apos;s designation (RP or RSW). <a href="#find-your-insurer" className="vs-link">Find your insurer above</a> or open the full list below.</p>
          </div>
        </div>
      </section>

      <section id="other-insurers">
        <div className="vs-sec vs-duo">
          <h2 className="vs-h2">Not on our list? You can still claim.</h2>
          <div className="vs-stack s">
            <p className="vs-lead">You pay for the session and we give you an official receipt. Send it in on your insurer&apos;s site or app, and they pay you back for whatever your plan covers.</p>
            <p className="vs-p s">GreenShield and Medavie Blue Cross work this way with us.</p>
          </div>
        </div>
      </section>

      {therapists.length > 0 ? (
        <section className="vs-navy" id="insurance-therapists">
          <div className="vs-sec vs-stack s" style={{ paddingBottom: 32 }}>
            <h2 className="vs-hb">Check their title</h2>
            <p className="vs-lead">Plans go by the therapist&apos;s title. Ask yours if it covers psychotherapists, social workers or both, then pick from here.</p>
            <h3 className="vs-h3 s">Find a therapist who fits your benefits</h3>
            <p className="vs-p">
              Meet our therapists accepting new clients for virtual therapy across Ontario. Compare their professional designations with the providers your plan covers. Coverage and direct billing depend on
              your individual plan and therapist. All consultations are free 20-minute phone calls.
            </p>
          </div>
          <TherapistStrip people={stripPeople(therapists)} source="insurance" />
          <div style={{ height: 48 }} />
        </section>
      ) : null}

      <FederalPlan bookingHref={BOOKING_URL} />
      <section aria-labelledby="guide">
        <div className="vs-sec vs-stack">
          <h2 id="guide" className="vs-h2">Find out how to use your insurance</h2>
          <Dropdowns level="h2" items={GUIDE} />
        </div>
      </section>
      <Questions light heading="Common insurance questions" items={QUESTIONS}>
        <p className="vs-p s">
          Still not sure about your benefits? Tell us your insurer on the request form and we&apos;ll go over your options on the call. Please leave out policy and member numbers. Looking for OHIP-covered care?{" "}
          <Link href="/ohip-psychotherapy" className="vs-link">Join the physician psychotherapy waitlist</Link>.
        </p>
      </Questions>
      <Closing title="Talk to a therapist first, for free" actions={<><BookPill href={BOOKING_URL} look="ink" placement="final_primary" /><CallPill /></>}>
        The 20-minute phone consultation costs nothing and doesn&apos;t use your benefits. You can ask about fit, fees and receipts before you pay for anything.
      </Closing>
    </SiteShell>
  );
}
