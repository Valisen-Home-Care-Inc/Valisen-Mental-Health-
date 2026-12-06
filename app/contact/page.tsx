import Link from "next/link";
import { ArrowRight, Clock3, Mail, MapPin, Phone, Printer } from "lucide-react";
import CrisisNote from "@/components/CrisisNote";
import Footer from "@/components/Footer";
import NavBar from "@/components/NavBar";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { breadcrumbSchema, jsonLd, pageMetadata } from "@/lib/seo";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

export const metadata = pageMetadata({
  path: "/contact",
  title: "Contact Valisen Mental Health | Ottawa Psychotherapy Clinic",
  description:
    "Phone, fax and email for Valisen Mental Health, an Ottawa psychotherapy clinic offering virtual care across Ontario. Request a free consultation online any time.",
  absoluteTitle: true,
});

export default function ContactPage() {
  return (
    <main className="bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])) }}
      />
      <NavBar />
      <section className="border-b border-hairline bg-[#F2F0EA] py-14 md:py-20">
        <div className="container-v max-w-[860px]">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal-dark">Contact</p>
          <h1 className="mt-3 font-serif text-[40px] font-medium leading-[1.05] text-ink md:text-[56px]">How to reach us.</h1>
          <p className="mt-5 max-w-[620px] text-[17px] leading-8 text-ink-secondary">
            The quickest way to start is a free 20-minute consultation request, which you can submit online at any hour.
            Our team will follow up to arrange a time.
          </p>
          <Link href={MATCHING_FORM_URL} className="btn-primary mt-8 min-h-[52px] gap-2 px-7 text-[15px] no-underline">
            Request a free consultation
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-v grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <dl className="divide-y divide-hairline rounded-[22px] border border-black/[0.07] bg-white px-6 md:px-8">
            <Row icon={<Phone size={19} aria-hidden="true" />} label="Phone">
              <a href={CLINIC_CONTACT.phoneHref} className="font-semibold text-teal-dark">{CLINIC_CONTACT.phoneDisplay}</a>
            </Row>
            <Row icon={<Mail size={19} aria-hidden="true" />} label="Email">
              <a href={CLINIC_CONTACT.emailHref} className="break-all font-semibold text-teal-dark">{CLINIC_CONTACT.email}</a>
              <span className="mt-1 block text-[13px] text-ink-secondary">For general questions. Please don’t include health information in email.</span>
            </Row>
            <Row icon={<Printer size={19} aria-hidden="true" />} label="Fax">
              <span className="font-semibold text-ink">{CLINIC_CONTACT.faxDisplay}</span>
              <span className="mt-1 block text-[13px] text-ink-secondary">For referrals and documents from healthcare providers.</span>
            </Row>
            <Row icon={<MapPin size={19} aria-hidden="true" />} label="Location">
              <span className="text-ink">Ottawa, Ontario</span>
              <span className="mt-1 block text-[13px] text-ink-secondary">Appointments are virtual, available anywhere in Ontario.</span>
            </Row>
            <Row icon={<Clock3 size={19} aria-hidden="true" />} label="Hours">
              <span className="text-ink">Online requests accepted 24/7</span>
              <span className="mt-1 block text-[13px] text-ink-secondary">
                Appointments, including evenings and weekends, are by arrangement with each clinician. Messages are not
                monitored around the clock.
              </span>
            </Row>
          </dl>

          <div className="space-y-5">
            <div className="rounded-[22px] bg-[#123F40] p-6 text-white md:p-8">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-teal-light">Healthcare providers</p>
              <p className="mt-2 font-serif text-[26px] leading-tight">Referring a patient?</p>
              <p className="mt-3 text-[14.5px] leading-6 text-white/75">
                Use our secure OceanMD eReferral or fax {CLINIC_CONTACT.faxDisplay}.
              </p>
              <a href="/referrals" className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-white no-underline hover:underline">
                Referral information <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
            <div className="rounded-[22px] border border-black/[0.07] bg-white p-6 md:p-8">
              <p className="text-[16px] font-semibold text-ink">Looking for OHIP-covered psychotherapy?</p>
              <p className="mt-2 text-[14.5px] leading-6 text-ink-secondary">Join our physician psychotherapy waitlist.</p>
              <Link href="/ohip-psychotherapy" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-teal-dark no-underline hover:underline">
                OHIP psychotherapy <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className="rounded-[22px] border border-[#B4412B]/20 bg-[#FBF3F0] p-6">
              <p className="text-[15px] font-semibold text-ink">In crisis or need urgent help?</p>
              <p className="mt-1 text-[13.5px] leading-6 text-ink-secondary">Valisen is not an emergency service. Call 911 in an emergency.</p>
              <CrisisNote className="mt-2" />
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[28px_1fr] gap-4 py-6 sm:grid-cols-[28px_120px_1fr]">
      <span className="mt-0.5 text-teal">{icon}</span>
      <dt className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-hint sm:pt-0.5">{label}</dt>
      <dd className="col-start-2 text-[15.5px] leading-6 sm:col-start-3">{children}</dd>
    </div>
  );
}
