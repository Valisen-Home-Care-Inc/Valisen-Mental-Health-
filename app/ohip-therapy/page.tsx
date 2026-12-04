import ClinicArticle, { clinicMetadata } from "@/components/ClinicArticle";
import OhipWaitlistForm from "@/components/OhipWaitlistForm";
import { clinic } from "@/lib/clinic";
import { waitlistEnabled } from "@/lib/server/ohipWaitlist";
export const dynamic = "force-dynamic";
const title = "Upcoming OHIP-insured physician psychotherapy in Ontario";
const intro = "Valisen is preparing a virtual physician psychotherapy service for Ontario patients. Appointments are not yet available. You can ask to hear from the team when the service opens.";
export const metadata = clinicMetadata("/ohip-therapy", title, intro);
export default function OhipPage() {
  return <ClinicArticle title={title} intro={intro} crumbs={[{label:"OHIP therapy",href:"/ohip-therapy"}]}>
    <a href="#waitlist" className="btn-primary">Join the OHIP therapy waitlist</a>
    <section><h2>Who may be eligible?</h2><p>OHIP can cover medically necessary physician services, including eligible virtual visits. The team will confirm your Ontario coverage and location. A physician will assess clinical suitability and decide the appropriate care plan with you. Your health card alone does not establish eligibility for this service.</p><p><a href="https://www.ontario.ca/page/what-ohip-covers">Read Ontario’s guide to OHIP coverage</a></p></section>
    <section><h2>How referrals and virtual visits will work</h2><p>When intake opens, a coordinator will explain any referral requirements and give you or your provider the approved secure route for documents. If you do not have a referring provider, you can still express interest. Please wait for instructions before sending clinical information.</p><p>For a virtual visit, the team will confirm where you will be, the appointment format and how to connect. Let us know if a private space, device, internet access or language is a barrier.</p></section>
    <section><h2>Private psychotherapy is a separate choice</h2><p>Private sessions with Valisen’s Registered Psychotherapists and Registered Social Workers are paid appointments. OHIP does not ordinarily pay for those private sessions. A private consultation or paid session is entirely optional and gives no priority for physician care. <a href="/insurance">See private fees and insurance options</a>.</p></section>
    <section id="waitlist"><h2>Join the OHIP therapy waitlist</h2><p>Joining records your interest. Eligibility, acceptance, timing and an appointment are confirmed separately. Enter only contact and coordination details. Keep your health card number, diagnoses and medical documents private.</p>
    <p>Only authorized clinic staff may access your request for coordination. To correct your details or withdraw, call <a href={clinic.phoneHref}>{clinic.phone}</a>. Staff will verify your identity privately before changing or removing your entry. <a href="/privacy-policy">Clinic privacy policy</a>.</p>
    {waitlistEnabled() ? <OhipWaitlistForm/> : <p role="status">Online registration is currently closed. Call the intake team at <a href={clinic.phoneHref}>{clinic.phone}</a> for waitlist information.</p>}</section>
    <p>Healthcare professionals can find the clinic’s <a href="/referrals">referral instructions</a>.</p>
  </ClinicArticle>;
}
