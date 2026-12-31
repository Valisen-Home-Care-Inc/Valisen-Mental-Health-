import Link from "next/link";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { BookPill, CallPill, Closing, Hero } from "@/components/site/ui";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/about",
  title: "About Valisen | Ottawa Virtual Psychotherapy Clinic",
  description:
    "Valisen is an Ottawa psychotherapy clinic offering secure online sessions with Registered Psychotherapists and Registered Social Workers across Ontario.",
  absoluteTitle: true,
});

export default function AboutPage() {
  return (
    <SiteShell>
      <Hero
        title={<>Making therapy <br />easier to get</>}
        sub="Making therapy actually accessible in Ottawa and Ontario"
        lead="Valisen exists because finding the right therapist in Ontario can feel complicated. We're here to make it easier — as a clinic, we keep the process clear and help make sure your insurance does the heavy lifting."
        actions={<><BookPill look="ink" placement="hero_primary" /><CallPill /></>}
      />
      <section className="vs-sec">
        <p className="vs-big">Pick who feels right. Talk to us for free. Then meet by video from anywhere in Ontario, in English, French, Arabic or Mandarin. Everyone is welcome here.</p>
      </section>
      <section className="vs-navy">
        <div className="vs-sec vs-stack s" style={{ paddingBottom: 32 }}>
          <h2 className="vs-hb">Meet the team</h2>
          <p className="vs-lead">Psychotherapists and social workers, all registered with their professional college.</p>
        </div>
        <TherapistStrip people={stripPeople()} />
        <div style={{ height: 48 }} />
      </section>
      <section className="vs-light">
        <div className="vs-sec vs-stack">
          <h2 className="vs-hb">What we hold ourselves to</h2>
          <div className="vs-tri">
            <div className="vs-stack s" style={{ gap: 16 }}><h3 className="vs-h3">Accessibility</h3><p className="vs-p">Therapy shouldn&apos;t be reserved for people who already know how to navigate the system. We meet you where you are.</p><p className="vs-p">No referral, and no forms to figure out first. If you don&apos;t know where to start, we&apos;ll help you pick.</p></div>
            <div className="vs-stack s" style={{ gap: 16 }}><h3 className="vs-h3">Trust</h3><p className="vs-p">Our therapists are Registered Psychotherapists and Registered Social Workers — regulated professionals who are accountable to their college.</p><p className="vs-p"><Link href="/faq/therapist-credentials" className="vs-link">How to check a therapist&apos;s registration</Link></p></div>
            <div className="vs-stack s" style={{ gap: 16 }}><h3 className="vs-h3">Responsiveness</h3><p className="vs-p">When you&apos;ve decided to ask for help, the next step should feel clear. Browse our therapist profiles, choose who feels right, and send a short consultation request — no referral required.</p><p className="vs-p">We tell you the fee before you book.</p></div>
          </div>
        </div>
      </section>
      <section>
        <div className="vs-sec vs-duo ln">
          <h2 className="vs-h2">We provide. Our therapists deliver.</h2>
          <div className="vs-stack s">
            <p className="vs-lead">Valisen Mental Health is an Ottawa therapy clinic. Our Registered Psychotherapists and Registered Social Workers provide virtual sessions directly to clients across Ontario.</p>
            <p className="vs-p">Browse our therapist profiles, choose who feels right for you, and request a free consultation. Your care is provided by a regulated clinician on our team from day one.</p>
            <p className="vs-p">That&apos;s how we keep things simple — and how we help make sure your insurance may cover your sessions the way it should.</p>
          </div>
        </div>
      </section>
      <Quiz />
      <Closing title="Book with Valisen" actions={<><BookPill look="ink" placement="final_primary" /><CallPill /></>}>
        Request a consultation or call us if you would like help choosing a therapist. Your first call is 20 minutes, by phone, and costs nothing.
      </Closing>
    </SiteShell>
  );
}
