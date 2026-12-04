import Link from "next/link";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { clinicFaqs, faqCategories } from "@/lib/clinicFaqs";

export default function FAQPage() {
  return (
    <>
      <NavBar />
      <main>
        <header className="bg-canvas py-16 md:py-24">
          <div className="container-v max-w-[860px]">
            <h1 className="font-serif text-[42px] leading-tight text-ink">Frequently asked questions about therapy</h1>
            <p className="mt-5 max-w-[640px] text-vbase text-ink-secondary">Find answers about choosing a clinician, using your benefits and starting virtual psychotherapy in Ontario.</p>
          </div>
        </header>
        <div className="container-v max-w-[900px] py-12 md:py-20">
          <nav className="flex flex-wrap gap-3" aria-label="Question categories">
            {Object.entries(faqCategories).map(([id, label]) => <a key={id} href={`#${id}`} className="btn-outline">{label}</a>)}
          </nav>
          {Object.entries(faqCategories).map(([id, label]) => (
            <section key={id} id={id} className="scroll-mt-28 mt-12">
              <h2 className="mb-5 font-serif text-[27px] text-ink">{label}</h2>
              <div className="space-y-3">
                {clinicFaqs.filter(item => item.category === id).map(item => (
                  <div key={item.slug} id={item.slug} className="rounded-card border border-hairline bg-white p-5">
                    <h3><Link className="font-serif text-xl text-teal underline underline-offset-4" href={`/faq/${item.slug}`}>{item.question}</Link></h3>
                    <p className="mt-2 leading-7 text-ink-secondary">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
          <p className="mt-10"><Link href="/consultation" className="btn-primary">Book a free consultation</Link></p>
        </div>
      </main>
      <Footer />
    </>
  );
}
