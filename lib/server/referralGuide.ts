import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import { clinic, fees, insurance } from "@/lib/clinic";
import { getReferralTherapists, REFERRAL_CONSENT } from "@/lib/referrals";
import { getVerifiedLanguages, formatTherapySession } from "@/lib/therapists";
import { referralChannels } from "@/lib/server/referralSettings";

const titles = {
  guide: "Healthcare Provider Referral Guide",
  form: "Private Psychotherapy Referral Form",
  poster: "Virtual Psychotherapy in Ontario",
};
export type ReferralDocument = keyof typeof titles;

export async function buildReferralDocument(kind: ReferralDocument) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(clinic.name + " - " + titles[kind]);
  pdf.setAuthor(clinic.name);
  pdf.setLanguage("en-CA");
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const teal = rgb(.09, .34, .34);
  const ink = rgb(.15, .16, .16);
  let page = pdf.addPage([612, 792]);
  let y = 732;
  const clinicians = getReferralTherapists();
  const portal = new URL("/referrals", clinic.url).href;
  const { fax } = referralChannels();

  function newPage() { page = pdf.addPage([612, 792]); y = 732; }
  function text(value: string, size = 11, font = regular, color = ink) {
    const words = value.normalize("NFKD").replace(/[\u2013\u2014]/g, "-")
      .replace(/[\u2018\u2019]/g, "'").replace(/[^\x20-\x7e]/g, "").split(/\s+/);
    let line = "";
    function printLine() {
      if (y < 62) newPage();
      page.drawText(line, { x: 54, y, size, font, color });
      y -= size + 5;
    }
    for (const word of words) {
      const next = line ? line + " " + word : word;
      if (line && font.widthOfTextAtSize(next, size) > 504) { printLine(); line = word; }
      else line = next;
    }
    if (line) printLine();
  }
  function section(heading: string) { y -= 8; text(heading, 15, bold, teal); }
  function blank(label: string) {
    text(label, 11, bold);
    y -= 5;
    page.drawLine({ start: { x: 54, y }, end: { x: 558, y }, thickness: .7, color: ink });
    y -= 18;
  }

  const logo = await pdf.embedJpg(await readFile(path.join(process.cwd(), "public", "valisen-logo.jpeg")));
  const scaled = logo.scaleToFit(130, 48);
  page.drawImage(logo, { x: 54, y: 740 - scaled.height, ...scaled });
  y = 664;
  text(titles[kind], kind === "poster" ? 33 : 24, serif, teal);
  if (kind === "guide") {
    text("Ottawa-based virtual outpatient care across Ontario");
    section("Who to refer");
    text("Patients seeking individual, couples or family psychotherapy within the clinician's scope. Care may address anxiety, depression, grief, relationship concerns and life transitions. The clinician confirms fit and whether virtual care is suitable.");
    section("How to refer for private care");
    text("1. Obtain the patient's consent to share contact information.");
    text("2. Visit the provider portal or call " + clinic.phone + " for an approved referral channel.");
    text(portal);
    text("3. The team contacts the patient about therapist fit, fees and availability. A referral is not a booking. Updates to the referring provider require separate authorization.");
    text(fax ? "Verified receiving fax: " + fax : "Call the team to verify the current secure fax destination before transmitting.");
    text("For detailed records, confirm OceanMD or secure fax with the team. Ordinary email is for general enquiries only.");
    section("Fees and insurance");
    text("Free " + fees.consultMinutes + "-minute private consultation. Individual care is $" + fees.individual + " per " + fees.minutes + " minutes, or $" + fees.qualifying + " with an RP (Qualifying). Couples sessions are $" + fees.couples + ", subject to clinician and appointment-type confirmation.");
    text(insurance.directBilling.join(", ") + " direct billing is available for eligible plans and services. Other plans may reimburse official receipts. Confirm designation, service and coverage before booking.");
    section("Upcoming physician psychotherapy");
    text("Patients may join the interest list at " + clinic.url + "/ohip-therapy. Eligibility, suitability and an appointment are not guaranteed. Private services are optional.");
    newPage();
    text("Therapist credentials and services", 24, serif, teal);
    text("Current referral languages: " + getVerifiedLanguages(clinicians).join(", ") + ".");
    for (const t of clinicians) {
      if (y < 175) newPage();
      section(t.name);
      text(t.credentials, 11, bold);
      if (t.registration) text(t.registration.college + " registration #" + t.registration.number);
      text("Languages: " + t.languages.join(", ") + ". Support: " + t.specialties.slice(0, 3).join(", ") + ".");
      text(formatTherapySession(t) + " | " + (t.acceptingNewClients ? "Accepting new clients" : "Contact for availability"));
      text(portal + "/therapists/" + t.slug, 9);
    }
    section("General enquiries");
    text(clinic.phone + " | " + clinic.email);
  } else if (kind === "form") {
    text("For private virtual psychotherapy in Ontario. Complete with patient authorization. Do not include diagnoses, clinical histories or health card numbers.");
    section("Delivery instructions");
    text(fax ? "Secure receiving fax: " + fax + ". Confirm receipt by calling " + clinic.phone + "." : "Call " + clinic.phone + " to verify the receiving secure medical fax number before sending this form.");
    text("Do not email the completed form. For OceanMD, confirm the current listing through " + portal + ".");
    section("Referring healthcare professional");
    blank("Provider name and professional designation");
    blank("Practice / organization and callback number");
    section("Patient contact and preferences");
    blank("Patient name");
    blank("Preferred contact method (phone or email) and agreed contact details");
    blank("Language or therapist preference, if requested");
    section("Authorization");
    text(REFERRAL_CONSENT, 10);
    blank("Provider signature and date");
    text("Receiving this referral does not confirm an appointment. For urgent emergencies, call 911.", 10);
  } else {
    text("Speak with a registered therapist from a private space in Ontario.", 18);
    y -= 15;
    text("A free " + fees.consultMinutes + "-minute consultation lets you ask about fees, language and whether a clinician is a good fit. You may contact us directly for private care.", 14);
    section("For referring healthcare professionals");
    text("Scan for clinician credentials, consent instructions, and ways to refer a patient.", 14);
    const qr = await pdf.embedPng(await QRCode.toBuffer(portal, { width: 600, margin: 4, errorCorrectionLevel: "M" }));
    page.drawImage(qr, { x: 200, y: 190, width: 212, height: 212 });
    y = 165;
    text(portal, 16, bold, teal);
    text("Referral coordination: " + clinic.phone, 15);
    text("Private therapy appointments require confirmation. Upcoming physician psychotherapy has a separate interest list.", 12);
  }
  const pages = pdf.getPages();
  pages.forEach((p, index) => p.drawText(clinic.name + "  |  " + (index + 1) + " / " + pages.length, { x: 54, y: 30, size: 9, font: regular, color: teal }));
  return pdf.save();
}

export async function referralDocumentResponse(kind: ReferralDocument) {
  const bytes = await buildReferralDocument(kind);
  return new Response(Buffer.from(bytes), { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": 'attachment; filename="valisen-healthcare-referral-' + kind + '.pdf"',
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
  } });
}
