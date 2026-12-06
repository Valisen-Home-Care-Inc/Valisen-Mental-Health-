import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/Logo";
import PrintButton from "@/components/ohip/PrintButton";
import { pageMetadata } from "@/lib/seo";
import { CLINIC_CONTACT, SITE_URL } from "@/lib/siteConfig";

export const metadata = pageMetadata({
  path: "/ohip-psychotherapy/referral-instructions",
  title: "Physician Referral Instructions — OHIP Psychotherapy | Valisen",
  description: "Printable instructions for physicians referring a patient to Valisen’s OHIP physician psychotherapy waitlist.",
  absoluteTitle: true,
  noindex: true,
});

export default function ReferralInstructionsPage() {
  return (
    <main className="min-h-screen bg-canvas py-10 print:bg-white print:py-0">
      <div className="mx-auto max-w-[780px] px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <Link href="/ohip-psychotherapy#referral" className="inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-teal-dark no-underline">
            <ArrowLeft size={16} aria-hidden="true" /> Back to OHIP psychotherapy
          </Link>
          <PrintButton />
        </div>

        <article className="rounded-[20px] border border-black/[0.08] bg-white p-7 text-ink shadow-sm sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
            <Logo />
            <div className="text-right text-[13px] leading-6 text-ink-secondary">
              <p>Fax: <strong className="text-ink">{CLINIC_CONTACT.faxDisplay}</strong></p>
              <p>Phone: {CLINIC_CONTACT.phoneDisplay}</p>
              <p>{SITE_URL.replace("https://", "")}</p>
            </div>
          </header>

          <p className="mt-8 text-[12px] font-semibold uppercase tracking-[0.16em] text-teal-dark">For the referring physician</p>
          <h1 className="mt-2 font-serif text-[32px] leading-tight">Referral to OHIP physician psychotherapy</h1>
          <p className="mt-4 text-[15px] leading-7 text-ink-secondary">
            Your patient has joined Valisen Mental Health’s waitlist for physician-provided psychotherapy. Valisen’s
            intake process for this service requires a physician referral. Appointments are not yet available; Valisen
            will contact the patient when they open.
          </p>

          <h2 className="mt-8 text-[18px] font-semibold">How to refer</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-7">
            <li>
              Fax the referral to <strong>{CLINIC_CONTACT.faxDisplay}</strong>.
            </li>
            <li>
              Mark it <strong>“OHIP physician psychotherapy — waitlist.”</strong>
            </li>
            <li>
              Include the patient’s name, date of birth, phone number, the referring physician’s name, billing number
              and contact information, and the reason for referral.
            </li>
            <li>Include any information you consider clinically relevant to psychotherapy.</li>
          </ol>

          <h2 className="mt-8 text-[18px] font-semibold">Please note</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink-secondary">
            <li>
              Valisen’s OceanMD eReferral form is for its private (registered psychotherapist) service. Please use fax
              for this OHIP pathway.
            </li>
            <li>
              A referral does not guarantee OHIP eligibility, coverage or an appointment date. Valisen will confirm
              eligibility and next steps with the patient.
            </li>
            <li>Valisen is an outpatient service and does not provide emergency or crisis care.</li>
          </ul>

          <h2 className="mt-8 text-[18px] font-semibold">Questions</h2>
          <p className="mt-3 text-[15px] leading-7 text-ink-secondary">
            Call {CLINIC_CONTACT.phoneDisplay}. Please do not send patient information by regular email.
          </p>

          <footer className="mt-10 border-t border-hairline pt-5 text-[12px] leading-5 text-ink-hint">
            Valisen Mental Health · Ottawa, Ontario · Provider information: {SITE_URL.replace("https://", "")}/referrals
          </footer>
        </article>
      </div>
    </main>
  );
}
