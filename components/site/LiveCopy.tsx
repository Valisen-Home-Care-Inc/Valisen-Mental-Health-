import { CARE_ACCESS_ITEMS, CLINICAL_HOURS_NOTE } from "@/lib/careAccess";
import { DIRECT_BILLING_CONDITIONS } from "@/lib/insuranceProviders";
import { INTAKE_NOTE, JANE_BOOKING_URL } from "@/lib/intake";
import { Pairs, type Faq } from "@/components/site/ui";

/**
 * Copy people already find us for in search. It appears on more than one page,
 * so it lives here once.
 */
const CARE_INTRO = "Fewer barriers between deciding to get support and your first session.";
export const CARE_HEADING = "Care that fits around your life.";

/** Every way we make it easier to start, as ruled rows. */
export function CareAccessBand() {
  return (
    <section className="vs-light" aria-labelledby="care-access">
      <div className="vs-sec vs-duo ln">
        <div className="vs-stack s">
          <h2 id="care-access" className="vs-h2">{CARE_HEADING}</h2>
          <p className="vs-p">{CARE_INTRO}</p>
          <p className="vs-p s">{CLINICAL_HOURS_NOTE}</p>
        </div>
        <dl className="vs-rows">
          {CARE_ACCESS_ITEMS.map((item) => <div key={item.id} className="vs-row c"><dt>{item.title}</dt><dd>{item.detail}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}

/** The same, folded up. */
export const CARE_ACCESS_FAQ: Faq = {
  question: CARE_HEADING,
  answer: (
    <>
      <p>{CARE_INTRO}</p>
      <Pairs items={CARE_ACCESS_ITEMS.map((item) => ({ title: item.title, body: item.detail }))} />
      <p>{CLINICAL_HOURS_NOTE}</p>
    </>
  ),
};

export const DIRECT_BILLING_FAQ: Faq = {
  question: "Direct billing with Sun Life and TELUS Health.",
  answer: (
    <>
      <p>
        Paying upfront and waiting on reimbursement can be its own barrier to care. We submit eligible claims for you, to Sun Life and to the many insurers that use TELUS Health
        eClaims, including Manulife, Canada Life and Desjardins.
      </p>
      <Pairs
        items={[
          { title: "Share your plan details", body: "Tell us your insurer when you book." },
          { title: "We submit the claim", body: "For eligible services, Valisen bills your insurer directly after each session." },
          { title: "You pay any remaining balance", body: "Only the portion your plan doesn’t cover, if any." },
        ]}
      />
      {DIRECT_BILLING_CONDITIONS.map((condition) => <p key={condition}>{condition}</p>)}
    </>
  ),
};

/** How to book, with the way in for people who already come here. */
export function BookingHelp() {
  const [before, after] = INTAKE_NOTE.split("directly through Jane");
  return <p>{before}<a href={JANE_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="vs-link">directly through Jane</a>{after}</p>;
}

const FIRST_SESSIONS = [
  { title: "Initial sessions", body: "Your therapist makes space to understand your situation, your history, and what you're hoping to work through." },
  { title: "Building the work", body: "Together you set goals and explore approaches that fit you. Therapy is collaborative - your therapist follows your lead." },
  { title: "Ongoing support", body: "Therapy is shaped around your goals, comfort level, and the kind of support that feels right for you." },
];

export function WhatToExpect({ steps = FIRST_SESSIONS }: { steps?: ReadonlyArray<{ title: string; body: string }> }) {
  return (
    <section className="vs-light">
      <div className="vs-sec vs-stack">
        <h2 className="vs-h2">From first session to feeling supported</h2>
        <ol className="vs-stp">{steps.map((step) => <li key={step.title}><h3 className="vs-h3">{step.title}</h3><p className="vs-p">{step.body}</p></li>)}</ol>
      </div>
    </section>
  );
}
