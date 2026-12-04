import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { clinic } from "@/lib/clinic";
import { clinicFaqs, faqCategories, getClinicFaq } from "@/lib/clinicFaqs";

export const dynamicParams = false;
type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return clinicFaqs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = getClinicFaq((await params).slug);
  if (!page) notFound();
  const url = `${clinic.url}/faq/${page.slug}`;
  return {
    title: page.question,
    description: page.answer,
    alternates: { canonical: url },
    openGraph: { title: page.question, description: page.answer, url, type: "article", images: ["/valisen-logo.png"] },
  };
}

export default async function FAQEntryPage({ params }: PageProps) {
  const page = getClinicFaq((await params).slug);
  if (!page) notFound();
  const related = clinicFaqs.filter(faq => faq.category === page.category && faq.slug !== page.slug).slice(0, 3);
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [{ "@type": "Question", name: page.question, acceptedAnswer: { "@type": "Answer", text: page.answer + " " + page.detail } }],
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: clinic.url },
        { "@type": "ListItem", position: 2, name: "FAQ", item: clinic.url + "/faq" },
        { "@type": "ListItem", position: 3, name: page.question, item: clinic.url + "/faq/" + page.slug },
      ],
    },
  };
  return (
    <>
      <NavBar />
      <main className="bg-canvas">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
        <div className="container-v max-w-[860px] py-12 md:py-20">
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap gap-3 text-sm text-teal">
            <Link href="/">Home</Link><Link href="/faq">FAQ</Link><span aria-current="page">{page.question}</span>
          </nav>
          <article>
            <Link href={`/faq#${page.category}`} className="font-semibold text-teal underline">{faqCategories[page.category]}</Link>
            <h1 className="mt-4 font-serif text-[36px] leading-tight text-ink md:text-[46px]">{page.question}</h1>
            <p className="my-7 text-lg leading-8 text-ink">{page.answer}</p>
            <h2 className="font-serif text-2xl text-ink">{page.heading}</h2>
            <p className="mt-4 leading-7 text-ink-secondary">{page.detail}</p>
            <h2 className="mt-10 font-serif text-2xl text-ink">Further information</h2>
            <ul className="mt-4 list-disc space-y-3 pl-6 text-teal">
              {page.links.map(link => <li key={link.href}><Link className="underline" href={link.href}>{link.label}</Link></li>)}
            </ul>
          </article>
          <aside className="mt-12 border-t border-hairline pt-7">
            <h2 className="font-serif text-2xl">Related questions</h2>
            <ul className="mt-4 grid gap-3">
              {related.map(faq => <li key={faq.slug}><Link className="text-teal underline" href={`/faq/${faq.slug}`}>{faq.question}</Link></li>)}
            </ul>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
