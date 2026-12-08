import nodemailer from "nodemailer";
import { absoluteUrl } from "@/lib/siteConfig";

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
