import { ArrowRight, FileInput, Printer, Stethoscope } from "lucide-react";
import { CLINIC_CONTACT, PROVIDER_REFERRALS_PATH } from "@/lib/siteConfig";

/**
 * Physician-trust section. Claims reflect what the clinic confirmed on
 * 2026-12-05: referrals from family doctors and physicians across Ottawa.
 * No counts, names, exclusivity claims, endorsements or partnerships.
 */
export default function HealthcareCommunity() {
  return (
    <section className="relative overflow-hidden bg-[#0F3536] py-16 text-white md:py-24" aria-labelledby="community-heading">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,#fff_1px,transparent_0)] [background-size:22px_22px]"
      />
      <div className="container-v relative grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div data-reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-teal-light">The physician’s choice in Ottawa</p>
          <h2 id="community-heading" className="mt-3 max-w-[640px] font-serif text-[38px] font-medium leading-[1.05] md:text-[56px]">
            Trusted by physicians across Ottawa.
          </h2>
          <p className="mt-5 max-w-[580px] text-[16.5px] leading-7 text-white/80">
            Family doctors and physicians throughout Ottawa refer their patients to Valisen. They count on us for
            timely access, regulated clinicians and care their patients can start without a waitlist.
          </p>
          {/* Plain anchor: /referrals has its own layout and security headers. */}
          <a
            href={PROVIDER_REFERRALS_PATH}
            className="mt-8 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-[#0F3536] no-underline shadow-lg transition hover:-translate-y-px"
          >
            Information for healthcare providers
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <ul data-reveal data-reveal-delay="1" className="divide-y divide-white/10 border-y border-white/10">
          <Item icon={<Stethoscope size={19} aria-hidden="true" />} title="Chosen by referring physicians" body="Family doctors and specialists across Ottawa refer their patients to Valisen." />
          <Item icon={<FileInput size={19} aria-hidden="true" />} title="Secure OceanMD eReferral" body="Referring clinicians can send referrals electronically." />
          <Item icon={<Printer size={19} aria-hidden="true" />} title={`Fax referrals: ${CLINIC_CONTACT.faxDisplay}`} body="Referrals are also accepted by fax." />
        </ul>
      </div>
    </section>
  );
}

function Item({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <li className="flex gap-4 py-5">
      <span className="mt-0.5 text-teal-light">{icon}</span>
      <div>
        <p className="text-[16px] font-semibold">{title}</p>
        <p className="mt-1 text-[14px] leading-6 text-white/70">{body}</p>
      </div>
    </li>
  );
}
