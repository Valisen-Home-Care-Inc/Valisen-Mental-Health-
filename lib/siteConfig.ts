/**
 * Single source of truth for public clinic contact details and external
 * referral destinations. Update values here; pages, footer, structured data
 * and the referral portal all read from this file.
 */
export const SITE_URL = "https://valisenmentalhealth.com";
export const SITE_NAME = "Valisen Mental Health";

export const CLINIC_CONTACT = {
  phoneDisplay: "613-707-0333",
  phoneHref: "tel:+16137070333",
  /** Secure fax for healthcare-provider referrals. */
  faxDisplay: "1-343-633-0032",
  /** E.164 form for structured data. Fax is never rendered as a tel: link. */
  faxE164: "+1-343-633-0032",
  email: "info@valisenmentalhealth.com",
  emailHref: "mailto:info@valisenmentalhealth.com",
  locality: "Ottawa",
  region: "ON",
  regionName: "Ontario",
  country: "CA",
} as const;

/**
 * OceanMD eReferral for Valisen's existing registered (private) psychotherapy
 * service. Do NOT reuse this for OHIP-insured physician psychotherapy.
 */
export const OCEAN_PSYCHOTHERAPY_EREFERRAL_URL =
  "https://ocean.cognisantmd.com/eRequest/2d4f4828-b143-43e5-b5ca-c03a4746fcdf";

/**
 * A separate Ocean service must be configured and verified for the OHIP
 * physician psychotherapy pathway. Until then this stays null and the site
 * directs physicians to fax referrals for that pathway instead.
 */
export const OCEAN_OHIP_PHYSICIAN_PSYCHOTHERAPY_EREFERRAL_URL: string | null = null;

export const OHIP_PATHWAY_PATH = "/ohip-psychotherapy";
export const PROVIDER_REFERRALS_PATH = "/referrals";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return path === "/" ? SITE_URL : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
