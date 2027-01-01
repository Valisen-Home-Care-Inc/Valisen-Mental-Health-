import type { Metadata } from "next";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import { BookPill, CallPill, Closing, GoList, Hero, LinkPill } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Mental Health Resources",
  description:
    "Clear, compassionate mental health guides and practical tools from Valisen Mental Health for people across Ontario.",
  alternates: { canonical: "/resources" },
  openGraph: {
    title: "Mental Health Resources | Valisen Mental Health",
    description:
      "Clear, compassionate mental health guides and practical tools from Valisen Mental Health.",
    url: "https://valisenmentalhealth.com/resources",
    type: "website",
  },
};

const GROUPS = [
  {
    heading: "What you might be feeling",
    items: [
      { href: "/resources/five-signs-of-perfectionism", title: "Five signs of perfectionism" },
      { href: "/faq/do-i-have-anxiety", title: "Do I have anxiety?" },
      { href: "/faq/am-i-depressed", title: "Am I depressed?" },
      { href: "/faq/am-i-burnt-out", title: "Am I burnt out?" },
      { href: "/faq/trauma-signs", title: "Do I have trauma?" },
      { href: "/faq/is-my-grief-normal", title: "Is my grief normal?" },
    ],
  },
  {
    heading: "ADHD",
    items: [
      { href: "/faq/could-it-be-adhd", title: "Could it be ADHD?" },
      { href: "/faq/why-cant-i-start-tasks", title: "Why can't I start?" },
      { href: "/faq/adhd-emotional-regulation", title: "ADHD and big emotions" },
      { href: "/faq/adhd-and-relationships", title: "ADHD and relationships" },
    ],
  },
  {
    heading: "Couples",
    items: [
      { href: "/faq/same-fight-over-and-over", title: "Why do we keep having the same fight?" },
      { href: "/faq/partner-wont-go-to-couples-therapy", title: "What if my partner won't come?" },
      { href: "/faq/after-discovering-an-affair", title: "What do I do after an affair?" },
      { href: "/faq/couples-therapy-cost-ontario", title: "What does couples therapy cost?" },
    ],
  },
];

export default function ResourcesPage() {
  return (
    <SiteShell>
      <Hero title="Things worth reading" sub="Useful language for what you may be feeling" size="md" lead="Thoughtful mental health guides designed to help you notice patterns, ask better questions, and decide what kind of support might fit." />
      <section className="vs-navy">
        <div className="vs-sec vs-duo">
          <div className="vs-stack s"><h2 className="vs-h2">Start with something recognizable</h2><p className="vs-p">Educational resources can offer a starting point, but they cannot diagnose a mental health condition.</p></div>
          <div className="vs-stack s">
            <h3 className="vs-h3">Five signs of perfectionism</h3>
            <p className="vs-p">High standards can be meaningful. But when “good enough” never arrives, mistakes feel personal, or success only moves the finish line, perfectionism may be taking more than it gives.</p>
            <div className="vs-act"><LinkPill href="/resources/five-signs-of-perfectionism" look="acc">Read the article</LinkPill><span className="vs-p s">8 minute read</span></div>
          </div>
        </div>
      </section>
      {GROUPS.map((group, index) => (
        <section key={group.heading} className={index % 2 ? "vs-light" : undefined}>
          <div className="vs-sec vs-stack"><h2 className="vs-h2">{group.heading}</h2><GoList half items={group.items} /></div>
        </section>
      ))}
      <section className="vs-light">
        <div className="vs-sec vs-stack">
          <h2 className="vs-h2">Explore at your own pace</h2>
          <GoList
            items={[
              { href: "/quiz", title: "Find your next step", body: "Take a private self-reflection quiz and see which therapist may align with what you want support with." },
              { href: "/faq", title: "Mental health questions", body: "Read direct answers about symptoms, therapy, insurance, fees, and what beginning care can look like." },
              { href: "/therapists", title: "Meet our therapists", body: "Learn about each clinician’s approach, areas of focus, availability, and the people they support." },
            ]}
          />
        </div>
      </section>
      <Quiz />
      <Closing title="Rather just talk?" actions={<><BookPill look="ink" placement="final_primary" /><CallPill /></>}>These pages can&apos;t diagnose anything. A free 20-minute call is a good place to start.</Closing>
    </SiteShell>
  );
}
