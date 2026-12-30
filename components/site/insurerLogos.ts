import { INSURERS, type Insurer } from "@/lib/insuranceProviders";

/** Trimmed logo files and their real sizes. The two GMS carriers share one logo. */
const SIZES: Record<string, readonly [number, number]> = {"canadian-benefit-providers": [387, 231], "belairdirect": [684, 146], "equitable": [418, 104], "canada-life-pshcp": [328, 151], "coughlin": [720, 166], "maximum-benefit": [720, 229], "cowan": [720, 167], "alberta-blue-cross": [489, 57], "simply-benefits": [720, 116], "union-benefits": [271, 105], "beneva": [720, 165], "first-canadian": [720, 154], "grouphealth": [525, 118], "industrial-alliance": [720, 391], "people-corporation": [720, 263], "uv-insurance": [720, 151], "canada-life": [720, 271], "chambers-of-commerce": [720, 335], "gms": [720, 170], "cinup": [531, 420], "claimsecure": [720, 160], "aga-financial": [396, 171], "manulife": [720, 132], "johnston-group": [720, 186], "desjardins": [720, 267], "manion": [337, 174], "telus-adjudicare": [280, 93], "bpa": [720, 214], "groupsource": [458, 189], "ccwu": [407, 420], "liuna-183": [420, 420], "liuna-506": [419, 420], "sun-life": [582, 161]};

const key = (id: string) => (id.startsWith("gms") ? "gms" : id);

export type InsurerLogo = { src: string; width: number; height: number };
export function insurerLogo(id: string): InsurerLogo | null {
  const size = SIZES[key(id)];
  if (!size) return null;
  return { src: id === "sun-life" ? "/logos/sun-life-cropped.png" : `/logos/insurers/${key(id)}.png`, width: size[0], height: size[1] };
}

export type StripLogo = InsurerLogo & { name: string; shownHeight: number };

/** Logos of very different shapes, sized to look about equally big. */
function sized(insurer: Insurer, area: number, maxHeight: number, maxWidth: number): StripLogo[] {
  const logo = insurerLogo(insurer.id);
  if (!logo) return [];
  const ratio = logo.width / logo.height;
  const name = insurer.id === "canada-life-pshcp" ? "Public Service Health Care Plan" : insurer.id.startsWith("gms") ? "GMS" : insurer.displayName;
  return [{ ...logo, name, shownHeight: Math.round(Math.min(Math.sqrt(area / ratio), maxHeight, maxWidth / ratio)) }];
}

/** Only insurers we bill and that pay us. The ones that pay the patient stay in the list, not here. */
const billed = INSURERS.filter((insurer) => insurer.status === "active" && !insurer.paysPatient);
export const BIG_LOGOS = billed.filter((insurer) => insurer.priority).flatMap((insurer) => sized(insurer, 23000, 124, 330));
export const SMALL_LOGOS = billed
  .filter((insurer) => !insurer.priority && insurer.id !== "gms-50")
  .flatMap((insurer) => sized(insurer, 10500, 82, 230));
