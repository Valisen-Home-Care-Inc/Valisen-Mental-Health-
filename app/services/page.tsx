import Link from "next/link";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import StickyBook from "@/components/site/StickyBook";
import TopicPanel from "@/components/site/TopicPanel";
import { liveTopics } from "@/components/site/topics";
import { Arrow, BookPill, CallPill, Hero, HowToStart, InsuranceBand, PriceNote, PriceTable } from "@/components/site/ui";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { MATCHING_FORM_URL, YOUTH_REQUEST_URL } from "@/lib/intake";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { pageMetadata } from "@/lib/seo";
import { getTherapistsByPopulation } from "@/lib/therapists";

export const metadata = pageMetadata({
  path: "/services",
  title: "Therapy Services in Ottawa & Ontario | Valisen Mental Health",
  description:
    "Online therapy for adults, couples, teens and children 6+ across Ontario: anxiety, depression, ADHD, trauma, grief and more. Evening and weekend times.",
  absoluteTitle: true,
});

/** Each service by its full name, with the line people already know it by. */
const LIVE_LINES: Record<string, [string, string]> = {
  "anxiety-therapy-ottawa": ["Anxiety Therapy", "Worry, panic, and the constant hum of what-if."],
  "depression-therapy-ottawa": ["Depression Therapy", "Heaviness, loss of joy, and finding your way back."],
  "trauma-therapy-ottawa": ["Trauma Therapy", "Careful, unhurried support for what you've been through."],
  "grief-counselling-ottawa": ["Grief Counselling", "Space for loss of every kind, at your pace."],
  "stress-therapy-ottawa": ["Stress Therapy", "Burnout, overload, and rebuilding your capacity."],
  "self-esteem-therapy-ottawa": ["Self-Esteem Therapy", "Building a kinder, steadier relationship with yourself."],
  "relationship-counselling-ottawa": ["Relationship Counselling", "For couples and individuals working through relationships."],
  "life-transitions-therapy-ottawa": ["Life Transitions Therapy", "Finding your footing through big changes."],
  "adhd-therapy-ottawa": ["ADHD Therapy", "Focus, big feelings, and going easier on yourself."],
  "child-therapy-ottawa": ["Child Therapy", "Support for children from age 6, and for you as a parent."],
  "teen-therapy-ottawa": ["Teen Therapy", "Someone to talk to who isn't a parent or a teacher."],
};

const YOUTH = new Set(["child-therapy-ottawa", "teen-therapy-ottawa"]);

export default function ServicesPage() {
  return (
    <SiteShell sticky={<StickyBook label="Book a free call" href={MATCHING_FORM_URL} />}>
      <Hero
        title="Therapy services in Ottawa and across Ontario"
        sub="What we help with"
        size="md"
        lead={
          <>
            All of our therapists are Registered Psychotherapists or Registered Social Workers practicing across Ontario. See{" "}
            <Link href="/faq/therapy-cost-ottawa" className="vs-link">what therapy costs</Link>, <Link href="/faq/rp-vs-rsw" className="vs-link">how an RP and an RSW differ</Link> and{" "}
            <Link href="/faq/how-to-book" className="vs-link">how booking works</Link>.
          </>
        }
        actions={<><BookPill look="ink" placement="hero_primary" /><CallPill /></>}
        note={<PriceNote />}
      />

      <section className="vs-sec" style={{ paddingTop: 56 }} aria-label="What we help with">
        <div className="vs-stack s" style={{ paddingBottom: 36 }}>
          <h2 className="vs-h2 s">Specialised therapy support</h2>
          <p className="vs-p">Our therapists have experience across a range of areas. Open the one that sounds like you. If it isn&apos;t here, call us and ask.</p>
        </div>
        <div className="vs-dd tp">
          {liveTopics().map((topic, index) => (
            <details key={topic.slug} id={topic.slug} open={index === 0}>
              <summary>
                <h3 className="tn">{LIVE_LINES[topic.slug]?.[0] ?? topic.name}</h3>
                <span className="tl">{topic.line}</span>
                <span className="vs-tx"><span className="o">Read more</span><span className="c">Close</span><Arrow down /></span>
              </summary>
              {LIVE_LINES[topic.slug] ? <p className="vs-p" style={{ paddingBottom: 22 }}><strong>{LIVE_LINES[topic.slug][0]}.</strong> {LIVE_LINES[topic.slug][1]}</p> : null}
              <TopicPanel topic={topic} bookingHref={YOUTH.has(topic.slug) ? YOUTH_REQUEST_URL : MATCHING_FORM_URL} more />
            </details>
          ))}
        </div>
      </section>

      <section>
        <div className="vs-sec vs-stack">
          <h2 className="vs-h2">Session types</h2>
          <div className="vs-rows">
            <div className="vs-row"><h3>Individual Therapy</h3><p>One-on-one sessions with a Registered Psychotherapist or Registered Social Worker, focused on what you&apos;re working through right now.</p></div>
            <div className="vs-row"><h3>Couples Therapy</h3><p>Sessions for two - for partners working on communication, repair, or major life transitions. By video, anywhere in Ontario. <Link href="/relationship-counselling-ottawa" className="vs-link">Couples and marriage counselling in Ottawa</Link> · <Link href="/online-couples-therapy-ontario" className="vs-link">Online couples therapy across Ontario</Link></p></div>
            {getTherapistsByPopulation("children-6-plus").length > 0 ? (
              <div className="vs-row"><h3>Child and Teen Therapy</h3><p>For children from age 6 and teens, with a therapist who works with young people. The free first call is with you, the parent. <Link href="/child-therapy-ottawa" className="vs-link">Child therapy in Ottawa</Link> · <Link href="/teen-therapy-ottawa" className="vs-link">Teen therapy in Ottawa</Link></p></div>
            ) : null}
          </div>
        </div>
      </section>

      <Quiz />

      <section className="vs-light" id="fees">
        <div className="vs-sec vs-duo">
          <div className="vs-stack s">
            <h2 className="vs-h2">Sessions and prices</h2>
            <p className="vs-p s">
              <Link href="/faq/therapy-cost-ottawa" className="vs-link">Therapy costs in Ottawa and Ontario</Link> ·{" "}
              <Link href="/faq/couples-therapy-cost-ontario" className="vs-link">Couples therapy fees</Link>
            </p>
            <p className="vs-p s">
              For couples, we also have pages on{" "}
              {getLiveCouplesPages().map((page, index, all) => (
                <span key={page.slug}>{index === 0 ? "" : index === all.length - 1 ? " and " : ", "}<Link href={`/${page.slug}`} className="vs-link">{page.linkText.charAt(0).toLowerCase() + page.linkText.slice(1)}</Link></span>
              ))}.
            </p>
            <p className="vs-p s">
              We also work in{" "}
              {getLiveLanguagePages().map((page, index, all) => (
                <span key={page.path}>{index === 0 ? "" : index === all.length - 1 ? " and " : ", "}<Link href={page.path} lang={page.htmlLang} className="vs-link">{page.language}</Link></span>
              ))}.
            </p>
            <div className="vs-act"><BookPill look="navy" /></div>
          </div>
          <PriceTable />
        </div>
      </section>

      <InsuranceBand heading="Many extended health plans may cover your sessions">
        Plans through work or school often cover Registered Psychotherapists, Registered Social Workers, or both. Your insurer can confirm what your own plan includes, and our insurance guide lists
        the questions to ask.
      </InsuranceBand>
      <HowToStart title="Find a therapist who fits"><p className="vs-p">Send a consultation request or call us if you would like help choosing a therapist.</p></HowToStart>
    </SiteShell>
  );
}
