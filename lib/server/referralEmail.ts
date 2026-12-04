import nodemailer from "nodemailer";
import { clinic } from "@/lib/clinic";

/** Optional administrative alert. This boundary accepts no user input. */
export async function notifyReferralTeam() {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.trim();
  if (!user || !pass) return;
  const transporter = nodemailer.createTransport({
    service: "gmail", auth: { user, pass }, requireTLS: true, logger: false, debug: false,
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
  });
  try {
    await transporter.sendMail({
      from: { name: "Valisen intake", address: user },
      to: clinic.email,
      subject: "Referral inbox needs review",
      text: "A new request is in the restricted provider referral queue. Sign in through your usual clinic administration process.",
    });
  } catch {
    // Staff work from the durable queue even when notification delivery fails.
    console.warn("provider-referral: administrative notification unavailable");
  } finally { transporter.close(); }
}
