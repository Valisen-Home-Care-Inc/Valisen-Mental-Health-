/**
 * Every insurer the website mentions, and what Valisen can do with each one.
 *
 * The clinic bills Sun Life through Sun Life Connect and every other insurer
 * through TELUS Health eClaims. CLINIC_ACTIVATIONS below decides which ones are
 * on. Every page, list, answer and FAQ follows from it.
 */

export type Designation = "RP" | "RP (Qualifying)" | "RSW";
export type BillingPlatform = "sun-life-connect" | "telus-eclaims" | "none";
export type ActivationStatus =
  /** The clinic has confirmed direct billing. */
  | "active"
  /** TELUS supports it, but the clinic hasn't confirmed it yet. */
  | "pending"
  /** Not on a platform we use. Patients pay, then claim with a receipt. */
  | "receipt"
  /** On TELUS, but not for psychotherapists or social workers. */
  | "unsupported";

export type ClinicActivation = {
  /** ISO date the clinic confirmed this. Never guess it. */
  verifiedAt: string;
  /** Only the designations actually confirmed. RP (Qualifying) is never implied by RP. */
  designations: readonly Designation[];
  /**
   * Therapist slugs still being added to this insurer's provider list. Patients
   * are told to ask first. Remove a slug once the insurer confirms that therapist.
   */
  awaitingTherapists?: readonly string[];
};

export type Insurer = {
  id: string;
  /** Name as the billing platform lists it. */
  name: string;
  /** Name used in sentences and on the request form. */
  displayName: string;
  /** Longer name for lists, with former names people may look for. */
  listName: string;
  platform: BillingPlatform;
  /** Professions the platform accepts. This says nothing about Valisen's own setup. */
  platformDesignations: readonly Designation[];
  /** Shown up front instead of in the expandable list. */
  priority: boolean;
  restrictions: readonly string[];
  /** We can send the claim, but the insurer pays the patient, never the clinic. */
  paysPatient: boolean;
  sourceUrl: string | null;
  /** ISO date the source was last read. Not a clinic confirmation. */
  sourceCheckedAt: string | null;
  /**
   * Insurer logo. Shown only once `permissionOn` holds the date the insurer
   * agreed to it in writing; until then the name appears as text.
   */
  logo?: { src: string; width: number; height: number; permissionOn: string | null };
  status: ActivationStatus;
  verifiedAt: string | null;
  activeDesignations: readonly Designation[];
  awaitingTherapists: readonly string[];
};

type InsurerRecord = Omit<Insurer, "id" | "status" | "verifiedAt" | "activeDesignations" | "awaitingTherapists">;

export const TELUS_CHART_URL =
  "https://plus.telushealth.co/page/eclaims/help/insurer_coverage_html/index.html";
/**
 * Last time the TELUS chart was checked row by row. Only insurers TELUS lists
 * for psychotherapists or social workers in Ontario belong here, so Quikcard
 * and PBAS/Drawbridge came off on December 29, 2026.
 */
const TELUS_CHECKED_AT = "2026-12-29";
const BOTH: readonly Designation[] = ["RP", "RSW"];

function telus(
  name: string,
  options: Partial<
    Pick<InsurerRecord, "displayName" | "listName" | "platformDesignations" | "priority" | "restrictions" | "paysPatient" | "sourceUrl">
  > = {},
): InsurerRecord {
  const displayName = options.displayName ?? name;
  return {
    name,
    displayName,
    listName: options.listName ?? displayName,
    platform: "telus-eclaims",
    platformDesignations: options.platformDesignations ?? BOTH,
    priority: options.priority ?? false,
    restrictions: options.restrictions ?? [],
    paysPatient: options.paysPatient ?? false,
    sourceUrl: options.sourceUrl ?? TELUS_CHART_URL,
    sourceCheckedAt: TELUS_CHECKED_AT,
  };
}

function receiptOnly(displayName: string): InsurerRecord {
  return {
    name: displayName,
    displayName,
    listName: displayName,
    platform: "none",
    platformDesignations: [],
    priority: false,
    restrictions: [],
    paysPatient: false,
    sourceUrl: null,
    sourceCheckedAt: null,
  };
}

/** Order matters: it is the order patients see. */
const RECORDS = {
  "sun-life": {
    name: "Sun Life",
    displayName: "Sun Life",
    listName: "Sun Life",
    platform: "sun-life-connect",
    platformDesignations: BOTH,
    priority: true,
    restrictions: ["Billed through the clinic's Sun Life Connect account, not TELUS Health eClaims."],
    paysPatient: false,
    sourceUrl: null,
    sourceCheckedAt: null,
    logo: { src: "/logos/sun-life-cropped.png", width: 582, height: 161, permissionOn: null },
  },
  "canada-life": telus("Canada Life", { priority: true, listName: "Canada Life (formerly Great-West Life)" }),
  "canada-life-pshcp": telus("Canada Life - PSHCP", {
    displayName: "Canada Life (PSHCP)",
    listName: "Canada Life: Public Service Health Care Plan (PSHCP)",
    priority: true,
    restrictions: [
      "Canada Life may pay the plan member instead of the clinic, for example when a claim is sent outside its processing hours.",
    ],
    sourceUrl: "https://plus.telushealth.co/page/eclaims/help/FAQ/PSHCP.htm",
  }),
  manulife: telus("Manulife Financial", {
    displayName: "Manulife",
    priority: true,
    restrictions: ["Manulife pays clinics by direct deposit only, so banking details must be on file with TELUS Health."],
    sourceUrl: "https://plus.telushealth.co/page/eclaims/help/FAQ/Manulife.htm",
  }),
  desjardins: telus("Desjardins Insurance", { displayName: "Desjardins", priority: true }),
  beneva: telus("Beneva Inc.", {
    displayName: "Beneva",
    listName: "Beneva (formerly SSQ and La Capitale)",
    priority: true,
  }),
  "industrial-alliance": telus("Industrial Alliance", {
    displayName: "iA Financial Group",
    listName: "iA Financial Group (Industrial Alliance)",
    priority: true,
  }),
  equitable: telus("Equitable", { listName: "Equitable (Equitable Life)", priority: true }),
  claimsecure: telus("ClaimSecure", { priority: true }),
  "alberta-blue-cross": telus("Alberta Blue Cross", {
    priority: true,
    restrictions: ["Accepted from clinicians in every province except Alberta."],
    sourceUrl: "https://plus.telushealth.co/page/eclaims/help/FAQ/Alberta_Blue_Cross.htm",
  }),
  grouphealth: telus("GroupHEALTH", { priority: true }),

  "aga-financial": telus("AGA Financial Group Inc.", { displayName: "AGA Financial Group" }),
  belairdirect: telus("belairdirect (formerly Johnson Inc.)", {
    displayName: "belairdirect",
    listName: "belairdirect (formerly Johnson)",
  }),
  bpa: telus("BPA - Benefit Plan Administrators", { displayName: "Benefit Plan Administrators (BPA)" }),
  "canadian-benefit-providers": telus("Canadian Benefit Providers"),
  ccwu: telus("Canadian Construction Workers Union", { paysPatient: true }),
  "chambers-of-commerce": telus("Chambers of Commerce Group Insurance"),
  cinup: telus("CINUP"),
  coughlin: telus("Coughlin & Associates Ltd.", { displayName: "Coughlin & Associates" }),
  cowan: telus("Cowan"),
  "first-canadian": telus("First Canadian"),
  "gms-49": telus("GMS Carrier 49"),
  "gms-50": telus("GMS Carrier 50"),
  gpm: telus("GPM Group Benefits", {
    restrictions: [
      "The TELUS chart shows this as supported, but its data file also holds a blanket restriction the chart ignores. Confirm with TELUS before activating.",
    ],
  }),
  groupsource: telus("GroupSource"),
  "johnston-group": telus("Johnston Group Inc.", { displayName: "Johnston Group" }),
  "liuna-183": telus("LiUNA Local 183", { paysPatient: true }),
  "liuna-506": telus("LiUNA Local 506", { paysPatient: true }),
  manion: telus("Manion", { platformDesignations: ["RP"] }),
  "maximum-benefit": telus("Maximum Benefit"),
  "people-corporation": telus("People Corporation", { platformDesignations: ["RSW"] }),
  "simply-benefits": telus("Simply Benefits"),
  "telus-adjudicare": telus("TELUS AdjudiCare"),
  "union-benefits": telus("Union Benefits"),
  "uv-insurance": telus("UV Insurance", { platformDesignations: ["RP"] }),
  rwam: telus("RWAM Insurance Administrators", { displayName: "RWAM", platformDesignations: [] }),
  mdm: telus("MDM Insurance Services Inc.", { displayName: "MDM Insurance", platformDesignations: [] }),

  greenshield: receiptOnly("GreenShield"),
  "medavie-blue-cross": receiptOnly("Medavie Blue Cross"),
} satisfies Record<string, InsurerRecord>;

export type InsurerId = keyof typeof RECORDS;

/** The day the clinic confirmed it direct bills through TELUS Health eClaims. */
const TELUS_CONFIRMED_AT = "2026-12-25";

/**
 * TELUS insurers to leave off even though the chart lists them. GPM's row
 * carries a blanket restriction in TELUS's own data, so ask TELUS first.
 */
const TELUS_ON_HOLD: readonly InsurerId[] = ["gpm"];

/** Every TELUS insurer that takes claims from our professions, for those professions only. */
function telusActivations(): Partial<Record<InsurerId, ClinicActivation>> {
  return Object.fromEntries(
    (Object.entries(RECORDS) as [InsurerId, InsurerRecord][])
      .filter(([id, record]) =>
        record.platform === "telus-eclaims" && record.platformDesignations.length > 0 && !TELUS_ON_HOLD.includes(id))
      .map(([id, record]) => [id, { verifiedAt: TELUS_CONFIRMED_AT, designations: record.platformDesignations }]),
  );
}

/**
 * THE ONE PLACE TO EDIT. To turn a TELUS insurer off, add it to TELUS_ON_HOLD.
 * To note something about one insurer, add its own line under telusActivations().
 * List "RP (Qualifying)" only if the insurer confirmed it separately.
 */
export const CLINIC_ACTIVATIONS: Partial<Record<InsurerId, ClinicActivation>> = {
  ...telusActivations(),
  "sun-life": {
    verifiedAt: "2026-12-20",
    designations: ["RP", "RSW"],
    awaitingTherapists: ["rachel-chen", "salima-chehardine"],
  },
};

/** Applies the clinic's confirmations to the insurer list. */
export function resolveInsurers(
  activations: Partial<Record<InsurerId, ClinicActivation>> = CLINIC_ACTIVATIONS,
): Insurer[] {
  return (Object.entries(RECORDS) as [InsurerId, InsurerRecord][]).map(([id, record]) => {
    const activation = activations[id];
    const status: ActivationStatus = activation
      ? "active"
      : record.platform === "none"
        ? "receipt"
        : record.platformDesignations.length === 0
          ? "unsupported"
          : "pending";
    return {
      ...record,
      id,
      status,
      verifiedAt: activation?.verifiedAt ?? null,
      activeDesignations: activation?.designations ?? [],
      awaitingTherapists: activation?.awaitingTherapists ?? [],
    };
  });
}

export const INSURERS: readonly Insurer[] = resolveInsurers();

export function getInsurer(id: InsurerId): Insurer {
  return INSURERS.find((insurer) => insurer.id === id)!;
}

/** Insurers the clinic has confirmed. The only ones we may say we bill. */
export const DIRECT_BILLING_PROVIDERS: readonly Insurer[] = INSURERS.filter(
  (insurer) => insurer.status === "active",
);

export const DIRECT_BILLING_CONDITIONS = [
  "Eligibility and coverage depend on your individual plan, the treating clinician’s designation and the insurer’s requirements.",
  "You remain responsible for any amount your insurer does not cover, including amounts above plan maximums.",
  "Direct billing is not available for every plan or service. For other insurers, Valisen provides official receipts you can submit for reimbursement.",
] as const;

/** Confirmed insurers for use in a sentence. Past three, the rest are summed up. */
export function directBillingProviderNames(
  locale: "en" | "fr" = "en",
  providers: readonly Insurer[] = DIRECT_BILLING_PROVIDERS,
): string {
  const and = locale === "fr" ? "et" : "and";
  // "Canada Life" already covers the federal plan it runs.
  const hasCanadaLife = providers.some((provider) => provider.id === "canada-life");
  const names = providers
    .filter((provider) => !(hasCanadaLife && provider.id === "canada-life-pshcp"))
    .map((provider) => provider.displayName);
  if (names.length > 3) {
    return `${names.slice(0, 3).join(", ")} ${and} ${locale === "fr" ? "d’autres assureurs" : "other insurers"}`;
  }
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} ${and} ${names[names.length - 1]}`;
}

/** For tight spaces: "Sun Life direct billing", or a general label once there are several. */
export function directBillingShortLabel(): string {
  return DIRECT_BILLING_PROVIDERS.length === 1
    ? `${DIRECT_BILLING_PROVIDERS[0].displayName} direct billing`
    : "Direct insurance billing";
}

const DESIGNATION_NAMES: Record<Designation, string> = {
  RP: "Registered Psychotherapists (RP)",
  "RP (Qualifying)": "Registered Psychotherapists (Qualifying)",
  RSW: "Registered Social Workers (RSW)",
};

export function designationNames(designations: readonly Designation[]): string {
  const names = designations.map((designation) => DESIGNATION_NAMES[designation]);
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export type InsurerAnswer = {
  headline: string;
  use: string;
  claim: string;
  therapists: string;
  next: string;
  ctaLabel: string;
};

const PLAN_DECIDES = "Yes, if your plan covers your therapist's designation. That depends on your own plan, not only the insurer.";
const RECEIPT_STEPS = "you pay for the session, then send in our official receipt to be reimbursed";
const BOOK = "Book a free 20-minute consultation";

/** Shown before anyone picks an insurer, so the page answers the basics without JavaScript. */
export function generalInsuranceAnswer(): InsurerAnswer {
  const names = directBillingProviderNames();
  return {
    headline: "The short answers",
    use: "Often, yes. Many plans cover Registered Psychotherapists, Registered Social Workers or both. Your own plan has the final say.",
    claim: `${names ? `Yes, for eligible plans with ${names}. ` : ""}Choose yours above to check. If we can't bill it directly, ${RECEIPT_STEPS}.`,
    therapists: "One whose designation is on your plan. Each therapist's designation is listed below.",
    next: "Book a free call and tell us your insurer. We'll let you know your options before you pay for anything.",
    ctaLabel: BOOK,
  };
}

/** For anyone whose insurer isn't in the list. */
export function unlistedInsurerAnswer(): InsurerAnswer {
  return {
    headline: "You can still use your benefits here",
    use: PLAN_DECIDES,
    claim: `Probably not directly, but ask us. Otherwise, ${RECEIPT_STEPS}.`,
    therapists: "One whose designation is on your plan. Ask your insurer about RP, RP (Qualifying) and RSW by name.",
    next: "Book a free call and tell us who your insurer is.",
    ctaLabel: BOOK,
  };
}

export function insurerAnswer(insurer: Insurer): InsurerAnswer {
  const { displayName: name } = insurer;

  if (insurer.status === "active" && insurer.paysPatient) {
    return {
      headline: `We can send your claim to ${name}, and they pay you back`,
      use: PLAN_DECIDES,
      claim: `Yes, if your plan allows it, but ${name} pays you, not us. You pay for the session, and they send you whatever your plan covers.`,
      therapists: `${designationNames(insurer.activeDesignations)}, if your plan lists them. If your therapist is an RP (Qualifying), ask us first.`,
      next: "Book a free call and tell us your insurer. We'll go over how the claim works before your first paid session.",
      ctaLabel: BOOK,
    };
  }

  if (insurer.status === "active") {
    const qualifying = insurer.activeDesignations.includes("RP (Qualifying)")
      ? ""
      : " If your therapist is an RP (Qualifying), ask us first.";
    const awaiting = insurer.awaitingTherapists.length > 0
      ? ` We're still adding some therapists to ${name}'s list, so check with us about yours.`
      : "";
    return {
      headline: `We can bill ${name} directly for eligible plans`,
      use: PLAN_DECIDES,
      claim: "Yes, if your plan allows it. We send the claim after each session and you pay whatever your plan doesn't cover.",
      therapists: `${designationNames(insurer.activeDesignations)}, if your plan lists them.${awaiting}${qualifying}`,
      next: "Book a free call and tell us your insurer. We'll confirm direct billing before your first paid session.",
      ctaLabel: BOOK,
    };
  }

  if (insurer.status === "pending") {
    const accepted = insurer.platformDesignations;
    const therapists =
      accepted.length > 1
        ? "Registered Psychotherapists (RP) or Registered Social Workers (RSW), whichever your plan lists. If your therapist is an RP (Qualifying), ask your insurer about that title by name."
        : `For a direct claim, ${designationNames(accepted)} only. You can see another therapist if your plan covers them, and claim with a receipt.`;
    return {
      headline: `Direct billing with ${name} isn't confirmed yet`,
      use: PLAN_DECIDES,
      claim: `Maybe. ${name} takes claims from ${designationNames(accepted)} through TELUS Health eClaims. We have access to that system, but we're still confirming ${name} for our clinic. Until we do, ${RECEIPT_STEPS}.`,
      therapists,
      next: "Ask us before your first paid session. We'll tell you where things stand with your insurer.",
      ctaLabel: "Ask about direct billing",
    };
  }

  return {
    headline: `You can claim back from ${name} with our receipt`,
    use: PLAN_DECIDES,
    claim:
      insurer.status === "unsupported"
        ? `No. ${name} doesn't currently take claims from psychotherapists or social workers through TELUS Health eClaims. Instead, ${RECEIPT_STEPS}.`
        : `No. With ${name}, ${RECEIPT_STEPS}.`,
    therapists: "One whose designation is on your plan. Ask your insurer about RP, RP (Qualifying) and RSW by name.",
    next: "Check your coverage with your insurer, then book a free call to find a therapist who fits.",
    ctaLabel: BOOK,
  };
}

/** One FAQ sentence on whether we bill an insurer, which stays true after activation. */
export function directBillingSentence(insurer: Insurer): string {
  if (insurer.status === "active" && insurer.paysPatient) {
    return `We can send the claim to ${insurer.displayName}, but they pay you back, so you pay for your session first.`;
  }
  if (insurer.status === "active") {
    return `We can bill ${insurer.displayName} directly for eligible plans, and you pay any amount that isn't covered.`;
  }
  if (insurer.status === "pending") {
    return `We haven't confirmed direct billing with ${insurer.displayName} yet, so plan to pay for your session and send in our receipt. Ask us when you book, in case that has changed.`;
  }
  return `We don't bill ${insurer.displayName} directly. You pay for your session and send in our receipt.`;
}
