import PsychologyTodaySeal from "@/components/PsychologyTodaySeal";
import { SiteLink } from "@/components/site/SiteHeader";
import { liveTopics } from "@/components/site/topics";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { JANE_BOOKING_URL } from "@/lib/intake";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

export default function SiteFooter({ plain = false, seal = true }: { plain?: boolean; seal?: boolean }) {
  const columns = [
    { heading: "We help with", links: liveTopics().map((topic) => ({ href: `/${topic.slug}`, label: topic.name })) },
    {
      heading: "Couples and languages",
      links: [
        ...getLiveCouplesPages().map((page) => ({ href: `/${page.slug}`, label: page.linkText })),
        ...getLiveLanguagePages().map((page) => ({ href: page.path, label: page.label })),
      ],
    },
    {
      heading: "The clinic",
      links: [
        { href: "/therapists", label: "Therapists" },
        { href: "/services", label: "Services" },
        { href: "/insurance", label: "Insurance" },
        { href: "/ohip-psychotherapy", label: "OHIP psychotherapy waitlist" },
        { href: "/referrals", label: "Refer a patient" },
        { href: "/about", label: "About" },
        { href: "/faq", label: "Questions" },
        { href: "/resources", label: "Articles" },
        { href: "/contact", label: "Contact" },
      ],
    },
  ];
  return (
    <footer className="vs-foot">
      <div className="in">
        <p className="crisis">In a crisis, call or text <strong>9-8-8</strong>, any time. In Ottawa you can also call <a href="tel:613-722-6914" style={{ color: "#fff" }}>613-722-6914</a>. For an emergency, call 911.</p>
        <div className="cols">
          {columns.map((column) => (
            <div key={column.heading}>
              <h2>{column.heading}</h2>
              <ul>{column.links.map((link) => <li key={link.href}><SiteLink href={link.href} plain={plain}>{link.label}</SiteLink></li>)}</ul>
            </div>
          ))}
          <div>
            <h2>Talk to us</h2>
            <ul>
              <li><a href={CLINIC_CONTACT.phoneHref}>{CLINIC_CONTACT.phoneDisplay}</a></li>
              <li><a href={CLINIC_CONTACT.emailHref}>{CLINIC_CONTACT.email}</a></li>
              <li><span>Fax {CLINIC_CONTACT.faxDisplay}</span></li>
              <li><span>Ottawa, Ontario</span></li>
              <li><a href={JANE_BOOKING_URL} target="_blank" rel="noopener noreferrer">Already a client? Book on Jane</a></li>
            </ul>
            {seal ? <PsychologyTodaySeal /> : null}
          </div>
        </div>
        <div className="end">
          <span>&copy; {new Date().getFullYear()} Valisen Mental Health</span>
          <span style={{ display: "flex", gap: 28 }}>
            <SiteLink href="/privacy-policy" plain={plain}>Privacy policy</SiteLink>
            <SiteLink href="/terms" plain={plain}>Terms</SiteLink>
          </span>
        </div>
      </div>
    </footer>
  );
}
