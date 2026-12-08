import nodemailer from "nodemailer";
import { CLINIC_CONTACT, absoluteUrl } from "@/lib/siteConfig";

export const OHIP_WAITLIST_ALERT_TO = "info@valisenmentalhealth.com";
export const OHIP_WAITLIST_ADMIN_PATH = "/admin/checkpoints/ohip-waitlist";

/**
 * Staff alert for a new waitlist registration. It deliberately carries no
 * personal information (no name, contact details, referral status or record
 * id): staff open the authenticated admin view to see the registration.
 */
export function buildOhipWaitlistAlert(receivedAt: Date) {
  const when = receivedAt.toLocaleString("en-CA", {
    timeZone: "America/Toronto",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return {
    to: OHIP_WAITLIST_ALERT_TO,
    subject: "New OHIP waitlist registration",
    text: `A new registration was added to the OHIP psychotherapy waitlist.

Received: ${when} (Ottawa time)

View it in the admin dashboard (staff login required):
${absoluteUrl(OHIP_WAITLIST_ADMIN_PATH)}

For privacy, this email does not include the person's name or contact details.`,
  };
}

/** Best-effort: a failed alert never affects the registration. Never logs details. */
export async function sendOhipWaitlistAlert(receivedAt = new Date()): Promise<void> {
  const user = process.env.GMAIL_USER?.trim();
  const password = process.env.GMAIL_APP_PASSWORD?.trim();
  if (!user || !password) return;
  const transporter = nodemailer.createTransport({
    service: "gmail", auth: { user, pass: password }, requireTLS: true,
    connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 15_000,
    logger: false, debug: false,
  });
  try {
    await transporter.sendMail({
      from: { name: "Valisen Website", address: user },
      ...buildOhipWaitlistAlert(receivedAt),
    });
  } catch {
    console.warn("ohip-waitlist: staff alert unavailable");
  } finally {
    transporter.close();
  }
}

/**
 * Confirmation for the person who registered. Sent only to the address they
 * entered. It repeats no other personal details (no name, phone or referral
 * status) and carries their private manage link. The token sits in the URL
 * fragment, so it never reaches server logs; only its hash is stored.
 */
export function buildOhipWaitlistConfirmation(input: {
  to: string;
  withdrawalToken: string;
  contactMethod: string;
}) {
  const manageUrl = `${absoluteUrl("/ohip-psychotherapy/withdraw")}#t=${input.withdrawalToken}`;
  const contactBy = input.contactMethod === "phone" ? "phone" : "email";
  return {
    to: input.to,
    replyTo: OHIP_WAITLIST_ALERT_TO,
    subject: "You're on the Valisen OHIP psychotherapy waitlist",
    text: `Thank you for registering for the OHIP psychotherapy waitlist at Valisen Mental Health.

WHAT HAPPENS NEXT
1. Ask your family doctor or another physician to fax a referral to ${CLINIC_CONTACT.faxDisplay}, marked "OHIP physician psychotherapy - waitlist". Instructions you can share with them:
${absoluteUrl("/ohip-psychotherapy/referral-instructions")}
2. We'll contact you by ${contactBy} when appointments become available.

Joining the waitlist is not a physician referral, does not book an appointment and does not guarantee OHIP coverage or a start date.

MANAGE YOUR REGISTRATION
Use this private link to stop messages about private therapy or to leave the waitlist. Please don't share it:
${manageUrl}

Questions? Call ${CLINIC_CONTACT.phoneDisplay} or reply to this email.

If you are in crisis or thinking about suicide, call or text 9-8-8 any time, or call 911.

Valisen Mental Health
${absoluteUrl("/")}`,
  };
}

/** Best-effort, like the staff alert: never affects the registration or logs details. */
export async function sendOhipWaitlistConfirmation(input: {
  to: string;
  withdrawalToken: string;
  contactMethod: string;
}): Promise<void> {
  const user = process.env.GMAIL_USER?.trim();
  const password = process.env.GMAIL_APP_PASSWORD?.trim();
  if (!user || !password || !input.withdrawalToken) return;
  const transporter = nodemailer.createTransport({
    service: "gmail", auth: { user, pass: password }, requireTLS: true,
    connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 15_000,
    logger: false, debug: false,
  });
  try {
    await transporter.sendMail({
      from: { name: "Valisen Mental Health", address: user },
      ...buildOhipWaitlistConfirmation(input),
    });
  } catch {
    console.warn("ohip-waitlist: registrant confirmation unavailable");
  } finally {
    transporter.close();
  }
}
