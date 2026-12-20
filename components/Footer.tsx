import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import CrisisNote from "./CrisisNote";
import Logo from "./Logo";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { getLiveSpecialties } from "@/lib/specialties";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

const YOUTH_AND_ADHD_LINKS = [
  { href: "/child-therapy-ottawa", label: "Child Therapy" },
  { href: "/teen-therapy-ottawa", label: "Teen Therapy" },
  { href: "/adhd-therapy-ottawa", label: "ADHD Therapy" },
].filter((link) => getLiveSpecialties().some((page) => `/${page.slug}` === link.href));

const COL_SERVICES = [
  { href: "/services", label: "Individual therapy" },
  { href: "/services", label: "Couples therapy" },
  { href: "/anxiety-therapy-ottawa", label: "Anxiety Therapy" },
  { href: "/depression-therapy-ottawa", label: "Depression Therapy" },
  { href: "/trauma-therapy-ottawa", label: "Trauma Therapy" },
  { href: "/grief-counselling-ottawa", label: "Grief Counselling" },
  { href: "/stress-therapy-ottawa", label: "Stress Therapy" },
  { href: "/self-esteem-therapy-ottawa", label: "Self-Esteem Therapy" },
  { href: "/relationship-counselling-ottawa", label: "Relationship Counselling" },
  { href: "/life-transitions-therapy-ottawa", label: "Life Transitions Therapy" },
  ...YOUTH_AND_ADHD_LINKS,
  ...getLiveLanguagePages().map((page) => ({ href: page.path, label: page.label })),
];

const COL_COMPANY = [
  { href: "/therapists", label: "Our Therapists" },
  { href: "/insurance", label: "Insurance & Direct Billing" },
  { href: "/ohip-psychotherapy", label: "OHIP Psychotherapy Waitlist" },
  { href: "/referrals", label: "For Healthcare Providers" },
  { href: "/about", label: "About Valisen" },
  { href: "/faq", label: "FAQ" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
];

const COL_LEGAL = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
];

export default function Footer({ tone = "default" }: { tone?: "default" | "brand" }) {
  return (
    // "brand" is the Valisen logo navy, used where a page adopts the brand look.
    <footer className={tone === "brand" ? "bg-[#0A1E57]" : "bg-[#1C1C1A]"}>
      <div className="container-v py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.25fr_1fr_0.75fr_0.75fr_1fr]">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-[300px] text-[13px] leading-[1.6] text-white/65">
              Ottawa psychotherapy clinic offering secure virtual care across
              Ontario, with evening and weekend appointments.
            </p>
          </div>

          <FooterCol heading="Services" links={COL_SERVICES} />
          <FooterCol heading="Company" links={COL_COMPANY} />
          <FooterCol heading="Legal" links={COL_LEGAL} />

          <div>
            <h2 className="mb-4 text-vxs font-normal uppercase tracking-[1.2px] text-white/60">
              Contact
            </h2>
            <ul className="space-y-1 text-[13px] text-white/70 md:space-y-2">
              <li>
                <a href={CLINIC_CONTACT.phoneHref} className="no-underline hover:text-teal-light">
                  Phone {CLINIC_CONTACT.phoneDisplay}
                </a>
              </li>
              <li>Fax {CLINIC_CONTACT.faxDisplay}</li>
              <li>
                <a href="mailto:info@valisenmentalhealth.com" className="no-underline hover:text-teal-light">
                  info@valisenmentalhealth.com
                </a>
              </li>
              <li className="text-white/60">Ottawa, Ontario</li>
            </ul>
          </div>
        </div>

        <p className="mt-12 flex items-center gap-2 text-[13px] font-semibold text-white/90">
          <BadgeCheck size={18} className="shrink-0 text-teal-light" aria-hidden="true" />
          Verified by Psychology Today
        </p>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 md:flex-row md:items-center">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-6">
            <span className="text-[12px] text-white/55">
              &copy; {new Date().getFullYear()} Valisen Mental Health. All rights reserved.
            </span>
            <div className="flex items-center gap-4">
              <Link href="/privacy-policy" className="text-[12px] text-white/60 hover:text-white/80 no-underline">
                Privacy Policy
              </Link>
              <span className="text-white/20" aria-hidden="true">|</span>
              <Link href="/terms" className="text-[12px] text-white/60 hover:text-white/80 no-underline">
                Terms of Service
              </Link>
            </div>
          </div>
          <CrisisNote dark className="md:text-right" />
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  heading,
  links,
}: {
  heading: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="mb-4 text-vxs font-normal uppercase tracking-[1.2px] text-white/60">{heading}</h2>
      <ul className="space-y-1 text-[13px] text-white/70 md:space-y-2">
        {links.map((link) => (
          <li key={link.label}>
            {link.href === "/referrals" ? <a href={link.href} className="inline-flex min-h-8 items-center no-underline hover:text-teal-light md:min-h-0">{link.label}</a> : <Link href={link.href} className="inline-flex min-h-8 items-center no-underline hover:text-teal-light md:min-h-0">{link.label}</Link>}
          </li>
        ))}
      </ul>
    </div>
  );
}
