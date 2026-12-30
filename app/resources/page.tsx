import type { Metadata } from "next";
import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import { BookPill, CallPill, Closing, GoList, Hero } from "@/components/site/ui";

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
      <Hero title="Things worth reading" size="md" lead="Plain answers for when something feels off and you're not sure what it is." />
      {GROUPS.map((group, index) => (
        <section key={group.heading} className={index % 2 ? "vs-light" : undefined}>
          <div className="vs-sec vs-stack"><h2 className="vs-h2">{group.heading}</h2><GoList half items={group.items} /></div>
        </section>
      ))}
      <Quiz />
      <Closing title="Rather just talk?" actions={<><BookPill look="ink" placement="final_primary" /><CallPill /></>}>These pages can&apos;t diagnose anything. A free 20-minute call is a good place to start.</Closing>
    </SiteShell>
  );
}
