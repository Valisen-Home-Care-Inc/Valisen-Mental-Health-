import type { Metadata } from "next";
import ReferralAnalytics from "@/components/ReferralAnalytics";
import ReferralForm from "@/components/ReferralForm";
import SiteShell from "@/components/site/SiteShell";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { Arrow, Closing, Questions, type Faq } from "@/components/site/ui";
import { REFERRAL_GUIDE_URL } from "@/lib/referrals";
import { CLINIC_CONTACT, OCEAN_PSYCHOTHERAPY_EREFERRAL_URL } from "@/lib/siteConfig";
import { COUPLES_SESSIONS, THERAPY_SESSION_PRICE_MAXIMUM, THERAPY_SESSION_PRICE_MINIMUM, getActiveTherapists } from "@/lib/therapists";

export const dynamic = "force-dynamic";
const title = "Refer a Patient | OceanMD eReferral & Fax | Valisen Mental Health";
const description = "Refer patients for virtual psychotherapy across Ontario by OceanMD eReferral or secure fax. Clinician availability, process and OHIP pathway details.";
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: "https://valisenmentalhealth.com/referrals" },
  openGraph: { title, description, url: "/referrals", type: "website", locale: "en_CA", images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Valisen Mental Health" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.jpg"] },
};

const STEPS = [
  { title: "We call your patient", body: "We go over what they need, who fits and when that person is free." },
  { title: "They choose a therapist", body: "They can start with a free 20-minute call before deciding." },
  { title: "They start", body: "Sessions are by video, from any private spot in Ontario, including evenings and weekends." },
];
const COMPARE = [
  { label: "Who they see", private: "A psychotherapist or social worker", ohip: "A physician" },
  { label: "Who pays", private: "The patient or their work plan", ohip: "OHIP, if the patient is eligible" },
  { label: "Wait", private: "No waitlist", ohip: "Not open yet. Patients can join the waitlist" },
  { label: "How to refer", private: "OceanMD, fax or the online form", ohip: "By fax only, marked \u201cOHIP physician psychotherapy, waitlist\u201d" },
];
const FAQS: Faq[] = [
  { question: "Does my patient need a referral to see you?", answer: "No. They can book with us directly. A referral just means we call them, so they don't have to make the first move. Some insurance plans do ask for one before they pay." },
  { question: "Can I ask for a specific therapist?", answer: "Yes. Write the name on the referral. We'll talk through the fit and current openings with your patient." },
  { question: "Will I hear back?", answer: "If you use the online form, we email you to say it arrived. We don't send clinical updates back automatically." },
  { question: "What will my patient pay?", answer: `$${THERAPY_SESSION_PRICE_MINIMUM} to $${THERAPY_SESSION_PRICE_MAXIMUM} for 50 minutes, or $${COUPLES_SESSIONS[0].price} for a couple. Many work plans cover part or all of it, and we bill many insurers directly when the plan is eligible.` },
  { question: "Can I email you a referral?", answer: "Please don't. Regular email isn't safe for patient details. Use OceanMD, the fax or the online form." },
];

function Ocean({ look }: { look: "acc" | "ink" }) {
  return (
    <a className={`vs-pill ${look}`} href={OCEAN_PSYCHOTHERAPY_EREFERRAL_URL} target="_blank" rel="noopener noreferrer" data-referral-event="referral_cta_clicked">
      <span>Refer through OceanMD<span className="vs-sr"> (opens in a new tab)</span></span><Arrow />
    </a>
  );
}
function Call() {
  return <a className="vs-pill line" href={CLINIC_CONTACT.phoneHref} data-referral-event="referral_phone_clicked">Call {CLINIC_CONTACT.phoneDisplay}</a>;
}

export default async function ReferralsPage({ searchParams }: { searchParams: Promise<{ therapist?: string }> }) {
  const { therapist } = await searchParams;
  const clinicians = getActiveTherapists();
  return (
    <SiteShell plain seal={false} action={{ href: "#referral-options", label: "Refer a patient" }}>
      <ReferralAnalytics />
      <section className="vs-acc">
        <div className="vs-sec hero">
          <h1 className="vs-h1">Refer a patient</h1>
          <div className="vs-hero-side"><p className="vs-lead">For family doctors, nurses, social workers and clinics. Send us your patient and we&apos;ll call them. Therapy is by video, anywhere in Ontario, with no waitlist.</p>
          <div className="vs-act"><Ocean look="ink" /><Call /></div></div>
        </div>
      </section>

      <section id="referral-options" className="vs-navy" aria-labelledby="ways">
        <div className="vs-sec vs-stack" style={{ paddingBottom: 72 }}>
          <div className="vs-act" style={{ justifyContent: "space-between", alignItems: "end", gap: "20px 72px" }}>
            <h2 id="ways" className="vs-h2">Three ways to send it</h2>
            <p className="vs-p" style={{ maxWidth: "22em" }}>They all reach the same team. Please get your patient&apos;s consent first.</p>
          </div>
          <div>
            <div className="vs-way"><h3>OceanMD</h3><div className="x"><Ocean look="acc" /><p>The most secure and direct way.</p></div></div>
            <div className="vs-way"><h3>Fax</h3><div><span className="vs-fax">{CLINIC_CONTACT.faxDisplay}</span><p style={{ marginTop: 18, fontSize: 20 }}>Include their name, phone number and the reason.</p></div></div>
            <div id="refer-patient">
              <details open={Boolean(therapist)}>
                <summary className="vs-way" style={{ cursor: "pointer", listStyle: "none" }} data-referral-event="referral_cta_clicked">
                  <h3>Online form</h3>
                  <span className="x"><span className="vs-pill line"><span className="o">Open the form</span><span className="c">Close the form</span></span><span>If you don&apos;t use OceanMD.</span></span>
                </summary>
                <div className="vs-formbox vs-refform"><ReferralForm initialTherapist={therapist} enabled={true} /></div>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="vs-sec vs-stack">
          <h2 className="vs-h2">Then we take it from there</h2>
          <ol className="vs-stp">{STEPS.map((step) => <li key={step.title}><h3 className="vs-h3">{step.title}</h3><p className="vs-p">{step.body}</p></li>)}</ol>
        </div>
      </section>

      <section className="vs-acc">
        <div className="vs-sec tight vs-stack s">
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>Who you can send us</h2>
          <p className="vs-big">Children from 6, teens, adults and couples, with anxiety, depression, OCD, trauma, grief, burnout, ADHD, or a relationship in trouble.</p>
          <p className="vs-p" style={{ marginTop: 12, fontWeight: 500 }}>We aren&apos;t a crisis service. If your patient needs help right now, send them to emergency care or have them call or text 9-8-8.</p>
        </div>
      </section>

      <section id="referral-therapists" className="vs-navy">
        <div className="vs-sec" style={{ paddingBottom: 32 }}><h2 className="vs-hb">Who they&apos;d see</h2></div>
        <TherapistStrip
          people={stripPeople(clinicians, (person) => ({
            languages: `${person.registration ? `${person.registration.college} ${person.registration.number}. ` : ""}${person.languages.join(", ")}`,
            href: `/referrals/therapists/${person.slug}`,
          }))}
          action={{ word: "Refer to", hrefPrefix: "/referrals?therapist=", hrefSuffix: "#refer-patient" }}
        />
        <div style={{ height: 48 }} />
      </section>

      <section className="vs-light">
        <div className="vs-sec vs-stack">
          <h2 className="vs-h2">Private, or through OHIP?</h2>
          <table className="vs-tab vs-cmp">
            <thead><tr><td style={{ width: "24%" }} /><th scope="col">Private therapy</th><th scope="col">OHIP, with a physician</th></tr></thead>
            <tbody>{COMPARE.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td data-l="Private therapy">{row.private}</td><td data-l="OHIP, with a physician">{row.ohip}</td></tr>)}</tbody>
          </table>
          <p className="vs-p s"><a className="vs-link" href="/ohip-psychotherapy">The OHIP waitlist and how to refer for it</a></p>
        </div>
      </section>

      <Questions items={FAQS} />

      <div id="referral-contact">
        <Closing title="Send us your patient" actions={<><Ocean look="ink" /><Call /></>}>
          Or fax {CLINIC_CONTACT.faxDisplay}. For general questions, email <a className="vs-link" href={CLINIC_CONTACT.emailHref}>{CLINIC_CONTACT.email}</a>, without patient details. You can also <a className="vs-link" href={REFERRAL_GUIDE_URL} download data-referral-event="referral_guide_downloaded">download our referral guide</a>.
        </Closing>
      </div>
    </SiteShell>
  );
}
