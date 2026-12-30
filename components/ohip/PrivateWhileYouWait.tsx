import Quiz from "@/components/site/Quiz";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { BookPill, LinkPill } from "@/components/site/ui";
import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { THERAPY_PRICE_RANGE, getAcceptingTherapists, getActiveTherapists } from "@/lib/therapists";

/**
 * Optional private-therapy path for people on the OHIP waitlist. Driven by
 * each therapist's `acceptingNewClients` flag, so it disappears on its own if
 * nobody is taking new private clients.
 */
export function privateTherapyAvailability() {
  const accepting = getAcceptingTherapists();
  return { accepting, all: accepting.length > 0 && accepting.length === getActiveTherapists().length };
}

export default function PrivateWhileYouWait() {
  const { accepting } = privateTherapyAvailability();
  if (accepting.length === 0) return null;
  const insurers = directBillingProviderNames();
  return (
    <>
      <section className="vs-navy" aria-labelledby="private-while-waiting-heading">
        <div className="vs-sec vs-stack s" style={{ paddingBottom: 32 }}>
          <h2 id="private-while-waiting-heading" className="vs-h2">Don&apos;t want to wait?</h2>
          <p className="vs-p">
            Private therapy has no waitlist. Sessions are {THERAPY_PRICE_RANGE}. OHIP doesn&apos;t cover them, but your work plan might
            {insurers ? `, and we bill ${insurers} for eligible plans` : ""}. You keep your place on the OHIP waitlist.
          </p>
          <div className="vs-act"><BookPill /><LinkPill href="/insurance">Check your insurance</LinkPill></div>
        </div>
        <TherapistStrip people={stripPeople(accepting)} />
        <div style={{ height: 40 }} />
      </section>
      <Quiz />
    </>
  );
}
