import Quiz from "@/components/site/Quiz";
import SiteShell from "@/components/site/SiteShell";
import { BookPill, CallPill, Hero } from "@/components/site/ui";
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
    <SiteShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])) }} />
      <Hero title="Talk to us" sub="How to reach us." lead="The quickest way to start is a free 20-minute consultation request, which you can submit online at any hour. Our team will follow up to arrange a time." actions={<><BookPill look="ink" placement="hero_primary" /><CallPill /></>} />
      <section className="vs-navy" aria-label="How to reach us">
        <div className="vs-sec">
          <div className="vs-way"><h2 className="vs-h3">Phone</h2><a className="vs-fax" href={CLINIC_CONTACT.phoneHref} style={{ textDecoration: "none" }}>{CLINIC_CONTACT.phoneDisplay}</a></div>
          <div className="vs-way"><h2 className="vs-h3">Email</h2><div className="vs-stack s" style={{ gap: 8 }}><a className="vs-h3 s" href={CLINIC_CONTACT.emailHref} style={{ fontSize: "clamp(19px, 3cqw, 32px)" }}>{CLINIC_CONTACT.email}</a><p className="vs-p s">For general questions. Please don&apos;t include health information in email.</p></div></div>
          <div className="vs-way"><h2 className="vs-h3">Fax</h2><div className="vs-stack s" style={{ gap: 8 }}><p className="vs-h3 s">{CLINIC_CONTACT.faxDisplay}</p><p className="vs-p s">For referrals and documents from healthcare providers. <a className="vs-link" href="/referrals">Refer a patient</a></p></div></div>
          <div className="vs-way"><h2 className="vs-h3">Location</h2><div className="vs-stack s" style={{ gap: 8 }}><p className="vs-h3 s">Ottawa, Ontario</p><p className="vs-p s">Appointments are virtual, available anywhere in Ontario.</p></div></div>
          <div className="vs-way"><h2 className="vs-h3">Hours</h2><div className="vs-stack s" style={{ gap: 8 }}><p className="vs-h3 s">Online requests accepted 24/7</p><p className="vs-p s">Appointments, including evenings and weekends, are by arrangement with each clinician. Messages are not monitored around the clock.</p></div></div>
        </div>
      </section>
      <section className="vs-light">
        <div className="vs-sec vs-duo">
          <div className="vs-stack s"><h2 className="vs-h2 s">Referring a patient?</h2><p className="vs-p">Use our secure OceanMD eReferral or fax {CLINIC_CONTACT.faxDisplay}.</p><p className="vs-p"><a className="vs-link" href="/referrals">Referral information</a></p></div>
          <div className="vs-stack s"><h2 className="vs-h2 s">Looking for OHIP-covered psychotherapy?</h2><p className="vs-p">Join our physician psychotherapy waitlist.</p><p className="vs-p"><a className="vs-link" href="/ohip-psychotherapy">OHIP psychotherapy</a></p></div>
        </div>
      </section>
      <section>
        <div className="vs-sec vs-duo">
          <h2 className="vs-h2">In crisis or need urgent help?</h2>
          <p className="vs-lead">Valisen is not an emergency service. Call or text 9-8-8 any time. In Ottawa you can also call <a className="vs-link" href="tel:613-722-6914">613-722-6914</a>. For an emergency, call 911.</p>
        </div>
      </section>
      <Quiz />
    </SiteShell>
  );
}
