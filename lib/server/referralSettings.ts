import { isCheckpointDatabaseConfigured } from "@/lib/server/supabaseServer";

export function referralChannels() {
  let ocean: string | null = null;
  try {
    const destination = new URL(process.env.REFERRAL_OCEAN_URL || "");
    const approvedDomain = ["oceanhealthmap.ca", "ocean.cognisantmd.com", "oceanmd.com"]
      .some(domain => destination.hostname === domain || destination.hostname.endsWith("." + domain));
    if (destination.protocol === "https:" && !destination.username && !destination.password && !destination.port &&
      approvedDomain && (destination.pathname.length > 1 || destination.search)) ocean = destination.href;
  } catch { /* An absent or malformed listing is never offered as a destination. */ }
  const fax = process.env.REFERRAL_SECURE_FAX?.trim() || "";
  const validFax = /^(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}$/.test(fax);
  return { ocean, fax: validFax ? fax : null };
}

export function referralsEnabled() {
  return process.env.SECURE_PROVIDER_REFERRALS_ENABLED === "true" &&
    isCheckpointDatabaseConfigured() && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() &&
      process.env.TURNSTILE_SECRET_KEY?.trim());
}
