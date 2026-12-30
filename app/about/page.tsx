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
        lead="Finding the right therapist in Ontario can feel complicated. We're an Ottawa clinic, and we started Valisen to make it simple."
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
          <h2 className="vs-hb">What you can count on</h2>
          <div className="vs-tri">
            <div className="vs-stack s" style={{ gap: 16 }}><h3 className="vs-h3">You don&apos;t need to know the system</h3><p className="vs-p">No referral, and no forms to figure out first. If you don&apos;t know where to start, we&apos;ll help you pick.</p></div>
            <div className="vs-stack s" style={{ gap: 16 }}><h3 className="vs-h3">You can check who we are</h3><p className="vs-p">Every therapist answers to a professional college. Their title is on their page, and you can <Link href="/faq/therapist-credentials" className="vs-link">look them up yourself</Link>.</p></div>
            <div className="vs-stack s" style={{ gap: 16 }}><h3 className="vs-h3">You&apos;ll know the next step</h3><p className="vs-p">Pick a therapist, send a short request, and we call you. We tell you the fee before you book.</p></div>
          </div>
        </div>
      </section>
      <Quiz />
      <Closing title="Come talk to us" actions={<><BookPill look="ink" placement="final_primary" /><CallPill /></>}>
        Your first call is 20 minutes, by phone, and costs nothing.
      </Closing>
    </SiteShell>
  );
}
