import { directBillingProviderNames } from "@/lib/insuranceProviders";
import { getVerifiedLanguages, joinList } from "@/lib/therapists";

/**
 * Clinic-confirmed access advantages. Wording deliberately separates online
 * intake (always open) from clinical care (by appointment) and scopes
 * "no waitlist" to private psychotherapy.
 */
export type CareAccessItem = { id: string; title: string; detail: string };

export const CARE_ACCESS_ITEMS: readonly CareAccessItem[] = [
  {
    id: "online-intake",
    title: "Online intake, any hour",
    detail:
      "Consultation requests and provider referrals can be submitted 24/7. Clinical care happens by appointment.",
  },
  {
    id: "no-private-waitlist",
    title: "No waitlist for private therapy",
    detail:
      "Clinicians are currently accepting new private psychotherapy clients, so a first session can often be arranged soon after your consultation.",
  },
  {
    id: "evenings-weekends",
    title: "Evening and weekend appointments",
    detail: "Times outside the standard workday, depending on the clinician.",
  },
  {
    id: "multilingual",
    title: "Therapy in more than one language",
    detail: `Sessions are available in ${joinList(getVerifiedLanguages())}.`,
  },
  {
    id: "virtual-ontario",
    title: "Virtual across Ontario",
    detail: "Secure video appointments from anywhere in the province.",
  },
  {
    id: "direct-billing",
    title: `Direct billing with ${directBillingProviderNames()}`,
    detail: "For eligible private psychotherapy services, subject to your plan.",
  },
  {
    id: "physician-referrals",
    title: "Secure physician referral pathways",
    detail: "OceanMD eReferral and fax for referring healthcare professionals.",
  },
] as const;

export const CLINICAL_HOURS_NOTE =
  "Online forms are always open, but they are not monitored around the clock. Valisen is not an emergency service.";
