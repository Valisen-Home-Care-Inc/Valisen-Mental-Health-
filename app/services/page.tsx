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

export const metadata = pageMetadata({
  path: "/services",
  title: "Therapy Services in Ottawa & Ontario | Valisen Mental Health",
  description:
    "Online therapy for adults, couples, teens and children 6+ across Ontario: anxiety, depression, ADHD, trauma, grief and more. Evening and weekend times.",
  absoluteTitle: true,
});

const YOUTH = new Set(["child-therapy-ottawa", "teen-therapy-ottawa"]);

export default function ServicesPage() {
  return (
    <SiteShell sticky={<StickyBook label="Book a free call" href={MATCHING_FORM_URL} />}>
      <Hero
        title="What we help with"
        size="md"
        lead="Open the one that sounds like you. If it isn't here, call us and ask."
        actions={<><BookPill look="ink" placement="hero_primary" /><CallPill /></>}
        note={<PriceNote />}
      />

      <section className="vs-sec" style={{ paddingTop: 56 }} aria-label="What we help with">
        <div className="vs-dd tp">
          {liveTopics().map((topic, index) => (
            <details key={topic.slug} id={topic.slug} open={index === 0}>
              <summary>
                <h2 className="tn">{topic.name}</h2>
                <span className="tl">{topic.line}</span>
                <span className="vs-tx"><span className="o">Read more</span><span className="c">Close</span><Arrow down /></span>
              </summary>
              <TopicPanel topic={topic} bookingHref={YOUTH.has(topic.slug) ? YOUTH_REQUEST_URL : MATCHING_FORM_URL} more />
            </details>
          ))}
        </div>
      </section>

      <Quiz />

      <section className="vs-light" id="fees">
        <div className="vs-sec vs-duo">
          <div className="vs-stack s">
            <h2 className="vs-h2">Sessions and prices</h2>
            <p className="vs-p s">
              For couples, we also have pages on{" "}
              {getLiveCouplesPages().map((page, index, all) => (
                <span key={page.slug}>{index === 0 ? "" : index === all.length - 1 ? " and " : ", "}<Link href={`/${page.slug}`} className="vs-link">{page.linkText.charAt(0).toLowerCase() + page.linkText.slice(1)}</Link></span>
              ))}.
            </p>
            <p className="vs-p s">
              We also work in{" "}
              {getLiveLanguagePages().map((page, index, all) => (
                <span key={page.path}>{index === 0 ? "" : index === all.length - 1 ? " and " : ", "}<Link href={page.path} className="vs-link">{page.language}</Link></span>
              ))}.
            </p>
            <div className="vs-act"><BookPill look="navy" /></div>
          </div>
          <PriceTable />
        </div>
      </section>

      <InsuranceBand />
      <HowToStart />
    </SiteShell>
  );
}
