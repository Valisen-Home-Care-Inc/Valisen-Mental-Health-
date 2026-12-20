/**
 * Insurers Valisen can bill directly. Add a provider only after the clinic has
 * confirmed an active direct-billing arrangement. Text wordmarks are used
 * instead of insurer logos unless written brand permission is on file.
 */
export type DirectBillingProvider = {
  id: string;
  name: string;
  /** Services the arrangement applies to, in patient-facing language. */
  appliesTo: string;
  /** ISO date the clinic last confirmed this arrangement. */
  confirmedAt: string;
  /**
   * Insurer logo. Shown only once `permissionOn` holds the date the insurer
   * agreed to it in writing; until then the name appears as text.
   */
  logo?: { src: string; width: number; height: number; permissionOn: string | null };
};

export const DIRECT_BILLING_PROVIDERS: readonly DirectBillingProvider[] = [
  {
    id: "sun-life",
    name: "Sun Life",
    appliesTo: "Eligible private psychotherapy services",
    confirmedAt: "2026-12-20",
    logo: { src: "/logos/sun-life-cropped.png", width: 582, height: 161, permissionOn: null },
  },
];

export const DIRECT_BILLING_CONDITIONS = [
  "Eligibility and coverage depend on your individual plan, the treating clinician’s designation and the insurer’s requirements.",
  "You remain responsible for any amount your insurer does not cover, including amounts above plan maximums.",
  "Direct billing is not available for every plan or service. For other insurers, Valisen provides official receipts you can submit for reimbursement.",
] as const;

export function directBillingProviderNames(): string {
  const names = DIRECT_BILLING_PROVIDERS.map((provider) => provider.name);
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
