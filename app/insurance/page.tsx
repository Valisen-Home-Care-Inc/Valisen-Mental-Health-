import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import { clinic, fees, insurance } from "@/lib/clinic";

const title = "Psychotherapy fees and insurance in Ontario";
const description = `Compare individual and couples psychotherapy fees, check eligible ${insurance.directBilling.join(", ")} direct billing and learn how to claim your receipt.`;
export const metadata: Metadata = {
  title, description, alternates: { canonical: `${clinic.url}/insurance` },
  openGraph: { title, description, url: `${clinic.url}/insurance`, images: ["/valisen-logo.png"] },
};

const prices = [
  { service: "Private introductory consultation", amount: "Free", detail: `${fees.consultMinutes}-minute phone conversation about fit, goals and scheduling.` },
  { service: "Standard individual psychotherapy", amount: `$${fees.individual}`, detail: `${fees.minutes} minutes with an applicable Registered Psychotherapist or Registered Social Worker.` },
  { service: "RP (Qualifying) individual psychotherapy", amount: `$${fees.qualifying}`, detail: `${fees.minutes} minutes with a Registered Psychotherapist (Qualifying) practising under supervision.` },
  { service: "Couples therapy", amount: `$${fees.couples}`, detail: "Confirm the clinician, duration and appointment type before booking. Ask your plan about couples coverage." },
];

const questions = [
  { question: "Do I need a referral to book private therapy?", answer: "You can self-refer for private psychotherapy. Ask your benefits provider whether it requires a referral or supporting document for reimbursement." },
  { question: "How do I find out what I will owe?", answer: "Give your insurer the clinician’s full designation and registration number, appointment type, fee and virtual format. Ask about your remaining annual balance, per-session maximum, deductible and coverage percentage." },
  { question: "Can I claim for both people in a couples session?", answer: "Ask your plan how a couples appointment is adjudicated and which receipt details it requires. Receipts must accurately identify the clinician and service provided. Coverage must be confirmed before the appointment." },
  { question: "Are Valisen’s private sessions covered by OHIP?", answer: "Private psychotherapy with an RP or RSW has a session fee. A separate physician-delivered service is upcoming. Any insured service depends on applicable OHIP rules, medical necessity, eligibility and clinical suitability." },
];

export default function InsurancePage() {
  return (
    <>
      <NavBar />
      <main>
        <header className="bg-canvas py-16 md:py-24">
          <div className="container-v max-w-[860px]">
            <nav aria-label="Breadcrumb" className="mb-7 text-sm text-teal"><Link href="/">Home</Link> / <span aria-current="page">Insurance and fees</span></nav>
            <h1 className="font-serif text-[42px] leading-tight text-ink md:text-v3xl">Insurance and fees for virtual therapy</h1>
            <p className="mt-5 max-w-[700px] text-vbase leading-7 text-ink-secondary">Check the price for the appointment you want, then ask your plan about the treating professional. Your consultation is an opportunity to confirm both before booking a paid session.</p>
          </div>
        </header>
        <section className="bg-white py-16" aria-labelledby="therapy-fees">
          <div className="container-v max-w-[860px]">
            <h2 className="font-serif text-3xl" id="therapy-fees">Private psychotherapy fees in Canadian dollars</h2>
            <dl className="mt-6 divide-y divide-hairline rounded-card border border-hairline px-6">
              {prices.map(row => <div key={row.service} className="py-5">
                <dt className="font-semibold text-ink">{row.service}</dt>
                <dd className="mt-1 leading-7 text-ink-secondary"><strong className="text-teal">{row.amount}</strong> · {row.detail}</dd>
              </div>)}
            </dl>
            <p className="mt-5 leading-7 text-ink-secondary">Ask intake about the fee for a family appointment. Confirm the actual service name and price in Jane before you book. If the listing differs, contact intake at <a className="text-teal underline" href={clinic.phoneHref}>{clinic.phone}</a>.</p>
          </div>
        </section>
        <section className="bg-canvas py-16" aria-labelledby="billing-options">
          <div className="container-v max-w-[860px]">
            <h2 className="font-serif text-3xl" id="billing-options">Two ways to use your benefits</h2>
            <h3 className="mt-7 font-serif text-2xl">Direct billing with {insurance.directBilling.join(", ")}</h3>
            <p className="mt-3 leading-7 text-ink-secondary">When your plan, service and clinician are eligible, Valisen can send the claim to the insurer directly. Ask intake to confirm eligibility before your appointment. You are responsible for the balance your plan does not pay.</p>
            <h3 className="mt-7 font-serif text-2xl">Paying first and claiming your receipt</h3>
            <p className="mt-3 leading-7 text-ink-secondary">Pay the session fee, keep the official receipt with the treating professional’s information, and submit it through your insurer’s claims process. Plans from {new Intl.ListFormat("en-CA", { type: "conjunction" }).format(insurance.reimbursementExamples)} may reimburse eligible services. Each plan sets its own rules.</p>
          </div>
        </section>
        <section className="bg-white py-16">
          <div className="container-v max-w-[860px]">
            <h2 className="mb-6 font-serif text-3xl">Questions to ask before booking</h2>
            {questions.map(faq => <details key={faq.question} className="border-b border-hairline py-4">
              <summary className="cursor-pointer font-semibold">{faq.question}</summary>
              <p className="mt-3 leading-7 text-ink-secondary">{faq.answer}</p>
            </details>)}
            <p className="mt-6"><Link className="text-teal underline" href="/ohip-therapy">Read about upcoming OHIP psychotherapy</Link></p>
            <p className="mt-8"><Link className="btn-primary" href="/consultation">Book a free consultation</Link></p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
