import PsychologyTodaySeal from "@/components/PsychologyTodaySeal";
import { SiteLink } from "@/components/site/SiteHeader";
import { liveTopics } from "@/components/site/topics";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { JANE_BOOKING_URL } from "@/lib/intake";
import { CLINIC_CONTACT } from "@/lib/siteConfig";
import { getSpecialty } from "@/lib/specialties";

export default function SiteFooter({ plain = false, seal = true, lang }: { plain?: boolean; seal?: boolean; lang?: string }) {
  const isFr = lang === "fr-CA";
  const enLang = isFr ? "en" : undefined;
  const columns: Array<{
    heading: string;
    lang?: string;
    links: Array<{ href: string; label: string; lang?: string }>;
  }> = [
    {
      heading: isFr ? "Nos services (en anglais)" : "We help with",
      lang: enLang,
      links: liveTopics().map((topic) => ({
        href: `/${topic.slug}`,
        label: (getSpecialty(topic.slug)?.name ?? topic.name).replace(/ in Ottawa$| in Ontario$/, ""),
      })),
    },
    {
      heading: isFr ? "Couples et langues" : "Couples and languages",
      lang: undefined,
      links: [
        ...getLiveCouplesPages().map((page) => ({ href: `/${page.slug}`, label: page.linkText, lang: enLang })),
        ...getLiveLanguagePages().map((page) => ({ href: page.path, label: page.label, lang: undefined })),
      ],
    },
    {
      heading: isFr ? "La clinique" : "The clinic",
      lang: enLang,
      links: isFr
        ? [
            { href: "/therapists", label: "Thérapeutes (en anglais)" },
            { href: "/services", label: "Services (en anglais)" },
            { href: "/insurance", label: "Assurances (en anglais)" },
            { href: "/ohip-psychotherapy", label: "Liste d’attente OHIP (en anglais)" },
            { href: "/referrals", label: "Orienter un patient (en anglais)" },
            { href: "/about", label: "À propos (en anglais)" },
            { href: "/faq", label: "Questions (en anglais)" },
            { href: "/resources", label: "Articles (en anglais)" },
            { href: "/contact", label: "Nous joindre (en anglais)" },
          ]
        : [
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
        <p className="crisis">
          {isFr ? (
            <>En cas de crise, appelez ou textez le <strong>9-8-8</strong>, jour et nuit. À Ottawa, vous pouvez aussi appeler le <a href="tel:613-722-6914" style={{ color: "#fff" }}>613-722-6914</a>. En cas d’urgence, composez le 911.</>
          ) : (
            <>In a crisis, call or text <strong>9-8-8</strong>, any time. In Ottawa you can also call <a href="tel:613-722-6914" style={{ color: "#fff" }}>613-722-6914</a>. For an emergency, call 911.</>
          )}
        </p>
        <div className="cols">
          {columns.map((column) => (
            <div key={column.heading} lang={column.lang}>
              <h2>{column.heading}</h2>
              <ul>{column.links.map((link) => <li key={link.href}><SiteLink href={link.href} plain={plain} lang={link.lang}>{link.label}</SiteLink></li>)}</ul>
            </div>
          ))}
          <div>
            <h2>{isFr ? "Nous joindre" : "Talk to us"}</h2>
            <ul>
              <li><a href={CLINIC_CONTACT.phoneHref}>{CLINIC_CONTACT.phoneDisplay}</a></li>
              <li><a href={CLINIC_CONTACT.emailHref}>{CLINIC_CONTACT.email}</a></li>
              <li><span>{isFr ? `Télécopieur ${CLINIC_CONTACT.faxDisplay}` : `Fax ${CLINIC_CONTACT.faxDisplay}`}</span></li>
              <li><span>Ottawa, Ontario</span></li>
              <li><a href={JANE_BOOKING_URL} target="_blank" rel="noopener noreferrer">{isFr ? "Déjà client ? Réserver sur Jane (en anglais)" : "Already a client? Book on Jane"}</a></li>
            </ul>
            {seal ? <PsychologyTodaySeal /> : null}
          </div>
        </div>
        <div className="end">
          <span>&copy; {new Date().getFullYear()} Valisen Mental Health</span>
          <span style={{ display: "flex", gap: 28 }}>
            <SiteLink href="/privacy-policy" plain={plain} lang={enLang}>{isFr ? "Politique de confidentialité" : "Privacy policy"}</SiteLink>
            <SiteLink href="/terms" plain={plain} lang={enLang}>{isFr ? "Conditions d’utilisation" : "Terms"}</SiteLink>
          </span>
        </div>
      </div>
    </footer>
  );
}
