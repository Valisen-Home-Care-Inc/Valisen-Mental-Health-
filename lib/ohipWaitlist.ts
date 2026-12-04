export const waitlistConsentVersion = "2026-12-04";
export const waitlistConsent = "I agree that Valisen may use these details to contact me about the upcoming physician psychotherapy service. I can withdraw at any time.";
export const locations = ["Ontario", "Elsewhere in Canada", "Outside Canada"] as const;
export const answers = ["Yes", "No", "Unsure"] as const;
export type WaitlistEntry = {
  name: string;
  method: "email" | "phone";
  contact: string;
  location: string;
  healthCard: string;
  provider: string;
};
export function validateWaitlist(value: unknown): WaitlistEntry | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  if (Object.keys(row).some(k => !["name","method","contact","location","healthCard","provider","consent","token","requestId"].includes(k))) return null;
  if (typeof row.name !== "string" || !row.name.trim() || row.name.length > 100 || /[\u0000-\u001f\u007f]/.test(row.name)) return null;
  if (row.consent !== true || !locations.some(v => v === row.location) || !answers.some(v => v === row.healthCard) || !answers.some(v => v === row.provider)) return null;
  if ((row.method !== "email" && row.method !== "phone") || typeof row.contact !== "string" || row.contact.length > 254) return null;
  const contact = row.method === "phone" ? row.contact.replace(/[\s().-]/g, "").replace(/^\+?1(?=\d{10}$)/, "") : row.contact.trim().toLowerCase();
  if (!(row.method === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) : /^\d{10}$/.test(contact))) return null;
  return { name: row.name.trim(), method: row.method, contact, location: String(row.location), healthCard: String(row.healthCard), provider: String(row.provider) };
}
