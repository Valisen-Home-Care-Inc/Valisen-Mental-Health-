import type { Metadata } from "next";
import ReferralAnalytics from "@/components/ReferralAnalytics";
import ReferralForm from "@/components/ReferralForm";
import SiteShell from "@/components/site/SiteShell";
import TherapistStrip from "@/components/site/TherapistStrip";
import { stripPeople } from "@/components/site/team";
import { directBillingProviderNames, directBillingShortLabel } from "@/lib/insuranceProviders";
import { Arrow, Closing, Dropdowns, HeadingSub, Pairs, Questions, type Faq } from "@/components/site/ui";
import { REFERRAL_GUIDE_URL, REFERRAL_REASONS } from "@/lib/referrals";
import { CLINIC_CONTACT, OCEAN_PSYCHOTHERAPY_EREFERRAL_URL } from "@/lib/siteConfig";
import { COUPLES_SESSIONS, THERAPY_SESSION_PRICE_MAXIMUM, THERAPY_SESSION_PRICE_MINIMUM, getActiveTherapists, getVerifiedLanguages } from "@/lib/therapists";

export const dynamic = "force-dynamic";
const title = "Refer a Patient | OceanMD eReferral & Fax | Valisen Mental Health";
const description = "Refer patients for virtual psychotherapy across Ontario by OceanMD eReferral or secure fax. Clinician availability, process and OHIP pathway details.";
export const metadata: Metadata = {
  title: { absolute: title }, description, alternates: { canonical: "https://valisenmentalhealth.com/referrals" },
  openGraph: { title, description, url: "/referrals", type: "website", locale: "en_CA", images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Valisen Mental Health" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.jpg"] },
};

const benefits = [
  ["Current clinician availability", "Browse clinicians accepting new clients and help patients explore available appointments. Timing is confirmed individually; no appointment window is guaranteed."],
  ["Ontario-wide virtual access", "Patients can attend from a private space in Ontario. Video appointments are available, with telephone options depending on the clinician."],
  ["A diverse clinician team", "Registered Psychotherapists, including a Qualifying clinician, and Registered Social Workers bring different clinical backgrounds and language capabilities."],
  ["Simple coordination", "Refer a patient with their consent, or share our information so they can contact us independently. The patient chooses their next step."],
];
const steps = [
  ["Submit the referral", "With the patient’s consent, send the referral through OceanMD, by fax, or with the secure form below."],
  ["We contact the patient", "Our team reviews the referral and contacts the patient to discuss their needs, therapist fit and availability."],
  ["Patient selects a clinician", "The patient can review suitable clinicians and discuss next steps before an appointment is arranged."],
  ["Care begins", "Once an appointment is confirmed, the patient begins virtual care with their selected clinician."],
];
const COMPARE = [
  { label: "Provided by", private: "Registered Psychotherapists and Registered Social Workers", ohip: "A physician" },
  { label: "Funding", private: `Private fee; not covered by OHIP. ${directBillingShortLabel()} for eligible services; receipts for other insurers.`, ohip: "Can be insured by OHIP for eligible patients. Eligibility is confirmed at intake." },
  { label: "Access", private: "No waitlist. Clinicians are accepting new clients.", ohip: "Appointments not yet available; patients can join the waitlist." },
  { label: "How to refer", private: "OceanMD eReferral, fax or the online form", ohip: `Fax ${CLINIC_CONTACT.faxDisplay}, marked “OHIP physician psychotherapy.” Please don’t use the OceanMD form above for this pathway.` },
];
const faqs = [
  ["Does a patient need a physician referral?", "No. Patients can contact Valisen directly or request a consultation. Healthcare professionals can also submit a referral with the patient’s consent."],
  ["Do you accept patients from anywhere in Ontario?", "Valisen offers virtual therapy across Ontario. Patients should have a private place for their appointment; the clinician will confirm location and suitability for virtual care."],
  ["What types of professionals provide care at Valisen?", "Our current team includes Registered Psychotherapists, a Registered Psychotherapist (Qualifying), and Registered Social Workers. Individual credentials and clinical backgrounds are listed on each profile."],
  ["How quickly can a patient get an appointment?", "The profiles below identify clinicians currently listed as accepting new clients. Appointment times vary by clinician and are confirmed during coordination. Submitting a referral does not reserve an appointment."],
  ["Can patients use insurance benefits?", `Valisen offers direct billing with ${directBillingProviderNames()} for eligible private psychotherapy services and provides itemized receipts for other insurers. Coverage depends on the patient’s plan, the clinician’s designation and insurer requirements; patients remain responsible for any amount not covered.`],
  ["Is psychotherapy at Valisen covered by OHIP?", "Current services are private psychotherapy with Registered Psychotherapists and Registered Social Workers, which OHIP does not cover. Valisen is preparing a separate physician-provided psychotherapy pathway that can be OHIP-insured for eligible patients; patients can join its waitlist now, and referrals for it are accepted by fax."],
  ["Which referral method should I use?", "For private psychotherapy, OceanMD eReferral is the most secure and direct option. Fax is also accepted. Please don’t send patient information by regular email."],
  ["Can I refer a patient to a specific therapist?", "Yes. Indicate a therapist preference in the referral form. Our team will discuss suitability and current availability with the patient; a preference does not guarantee a booking."],
  ["What happens after I submit a referral?", "After the form confirms receipt, our team reviews the referral and contacts the patient using their preferred method. Patients can explore therapist fit and scheduling. Clinical information is not automatically shared back with the referring provider."],
];

const FAQS: Faq[] = [
  ...faqs.map(([question, answer]) => ({ question, answer })),
  { question: "What will my patient pay?", answer: `$${THERAPY_SESSION_PRICE_MINIMUM} to $${THERAPY_SESSION_PRICE_MAXIMUM} for 50 minutes, or $${COUPLES_SESSIONS[0].price} for a couple. Many work plans cover part or all of it, and we bill many insurers directly when the plan is eligible.` },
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
          <h1 className="vs-h1">Refer a patient<HeadingSub>Refer Your Patients to Accessible Mental Health Care</HeadingSub></h1>
          <div className="vs-hero-side"><p className="vs-lead">Trusted by family doctors and physicians across Ottawa, Valisen Mental Health connects patients throughout Ontario with registered clinicians for secure virtual psychotherapy, including evening and weekend appointments.</p>
          <div className="vs-act"><Ocean look="ink" /><Call /></div>
          <p className="vs-price"><strong>Secure eReferral.</strong> Fax <span style={{ whiteSpace: "nowrap" }}>{CLINIC_CONTACT.faxDisplay}</span>. No waitlist for private psychotherapy.</p></div>
        </div>
      </section>

      <section id="referral-options" className="vs-navy" aria-labelledby="ways">
        <div className="vs-sec vs-stack" style={{ paddingBottom: 72 }}>
          <div className="vs-act vs-ways" style={{ justifyContent: "space-between", alignItems: "end", gap: "20px 72px" }}>
            <h2 id="ways" className="vs-h2">Three ways to refer</h2>
            <p className="vs-p" style={{ maxWidth: "22em" }}>Each method reaches the same intake team. Please obtain the patient’s consent first.</p>
          </div>
          <div>
            <div className="vs-way"><h3>OceanMD eReferral</h3><div className="x"><Ocean look="acc" /><p>Recommended. Send the referral through Valisen’s secure Ocean eReferral form for registered psychotherapy. The form opens on OceanMD’s site.</p></div></div>
            <div className="vs-way"><h3>Fax</h3><div><span className="vs-fax">{CLINIC_CONTACT.faxDisplay}</span><p className="vs-faxp" style={{ marginTop: 18 }}>Include the patient’s name, phone number and reason for referral.</p></div></div>
            <div id="refer-patient">
              <details open={Boolean(therapist)}>
                <summary className="vs-way" style={{ cursor: "pointer", listStyle: "none" }} data-referral-event="referral_cta_clicked">
                  <h3>Online referral form</h3>
                  <span className="x"><span className="vs-pill line"><span className="o">Open the form</span><span className="c">Close the form</span></span><span>Share the patient’s contact details and a general reason for referral.</span></span>
                </summary>
                <div className="vs-formbox vs-refform"><ReferralForm initialTherapist={therapist} enabled={true} /></div>
              </details>
            </div>
          </div>
          <p className="vs-note">OceanMD is a product of CognisantMD. Valisen uses Ocean to receive eReferrals; this does not imply endorsement by CognisantMD.</p>
        </div>
      </section>

      <section>
        <div className="vs-sec vs-stack">
          <h2 className="vs-h2">How Referrals Work</h2>
          <ol className="vs-stp four">{steps.map(([heading, body]) => <li key={heading}><h3 className="vs-h3 s">{heading}</h3><p className="vs-p s">{body}</p></li>)}</ol>
        </div>
      </section>

      <section className="vs-acc">
        <div className="vs-sec tight vs-stack s">
          <h2 style={{ fontSize: 22, fontWeight: 600 }}>Who You Can Refer</h2>
          <p className="vs-big">Children from 6, teens, adults and couples, with anxiety, depression, OCD, trauma, grief, burnout, ADHD, or a relationship in trouble.</p>
          <p className="vs-p" style={{ marginTop: 12, fontWeight: 500 }}><strong>Outpatient care only.</strong> Valisen Mental Health is not an emergency or crisis service. Patients requiring immediate emergency intervention should be directed to appropriate emergency or crisis resources.</p>
        </div>
      </section>

      <section id="referral-therapists" className="vs-navy">
        <div className="vs-sec" style={{ paddingBottom: 32 }}><h2 className="vs-hb">Meet Our Therapists</h2><p className="vs-p" style={{ marginTop: 20 }}>Review credentials, language options and areas of support before making a referral. Accepting new clients does not guarantee an immediate appointment. Confirm timing with our team.</p></div>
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
          <h2 className="vs-h2">Private psychotherapy and OHIP physician psychotherapy</h2>
          <p className="vs-p">Two separate services with different referral routes.</p>
          <table className="vs-tab vs-cmp">
            <thead><tr><td style={{ width: "24%" }} /><th scope="col">Private psychotherapy<small>Available now</small></th><th scope="col">OHIP physician psychotherapy<small>Waitlist</small></th></tr></thead>
            <tbody>{COMPARE.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td data-l="Private psychotherapy">{row.private}</td><td data-l="OHIP physician psychotherapy">{row.ohip}</td></tr>)}</tbody>
          </table>
          <p className="vs-p s"><a className="vs-link" href="/ohip-psychotherapy">Patient waitlist and referral instructions</a></p>
        </div>
      </section>

      <section aria-labelledby="simple-referral">
        <div className="vs-sec vs-stack">
          <div className="vs-stack s"><h2 id="simple-referral" className="vs-h2">A Simple Referral Option for Your Patients</h2><p className="vs-p">A clear pathway from your recommendation to a conversation about care.</p></div>
          <Dropdowns
            items={[
              ...benefits.map(([question, answer]) => ({ question, answer })),
              {
                question: "Referral Information",
                answer: (
                  <Pairs
                    items={[
                      { title: "Care setting", body: "Outpatient virtual psychotherapy" },
                      { title: "Patients", body: "Children from 6, teens, adults and couples in Ontario" },
                      { title: "Languages", body: getVerifiedLanguages(clinicians).join(", ") },
                      { title: "Appointments", body: "Secure video; telephone options by clinician" },
                      { title: "Current availability", body: `${clinicians.filter((item) => item.acceptingNewClients).length} clinicians accepting new clients. Availability varies by clinician. Contact our team for current appointment times.` },
                      { title: "Reasons for referral", body: `${REFERRAL_REASONS.join(", ")}.` },
                      { title: "Who refers", body: "We welcome referrals from family physicians, clinics, hospital teams, social workers, nurses and community providers." },
                    ]}
                  />
                ),
              },
              {
                question: "Before you submit",
                answer: (
                  <>
                    <p>A straightforward first step towards finding suitable care. Please obtain the patient’s consent before sharing their information.</p>
                    <ul><li>The patient is seeking outpatient care.</li><li>The patient is aware Valisen may contact them.</li><li>Contact details and preferences are accurate.</li></ul>
                  </>
                ),
              },
              {
                question: "Prefer another referral method?",
                answer: (
                  <>
                    <p>Use OceanMD eReferral, fax <strong>{CLINIC_CONTACT.faxDisplay}</strong>, or call our team.</p>
                    <p>Email is for general enquiries. Please do not include patient details or clinical information in ordinary email.</p>
                  </>
                ),
              },
              {
                question: "Referral Resources",
                answer: (
                  <>
                    <h3 className="vs-pt">Valisen Mental Health Therapist Referral Guide</h3>
                    <p>A concise overview of our clinicians, services, languages, and referral information for healthcare providers.</p>
                    <p><a className="vs-link" href={REFERRAL_GUIDE_URL} download data-referral-event="referral_guide_downloaded">Download Referral Guide</a></p>
                  </>
                ),
              },
            ]}
          />
        </div>
      </section>

      <Questions light heading="A Few Helpful Details" items={FAQS} />

      <div id="referral-contact">
        <Closing title="Have a Patient Who May Benefit From Therapy?" actions={<><Ocean look="ink" /><Call /></>}>
          Send a secure eReferral or fax {CLINIC_CONTACT.faxDisplay}. Our team will contact the patient to discuss fit and availability. For general questions, email <a className="vs-link" href={CLINIC_CONTACT.emailHref}>{CLINIC_CONTACT.email}</a>, without patient details. You can also <a className="vs-link" href={REFERRAL_GUIDE_URL} download data-referral-event="referral_guide_downloaded">download our referral guide</a>.
        </Closing>
      </div>
    </SiteShell>
  );
}
