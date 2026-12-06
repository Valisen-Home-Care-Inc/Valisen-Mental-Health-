import { randomBytes } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/server/turnstile", () => ({ verifyTurnstile: vi.fn(async () => ({ ok: true })) }));

import { POST as register, GET as status } from "@/app/api/ohip-waitlist/route";
import { POST as withdraw } from "@/app/api/ohip-waitlist/withdraw/route";
import {
  EMPTY_OHIP_WAITLIST,
  OHIP_REQUIRED_CONSENT,
  validateOhipWaitlist,
} from "@/lib/ohipWaitlist";
import {
  decryptField,
  encryptField,
  listWaitlistForAdmin,
  ohipWaitlistReadiness,
  resetOhipWaitlistMemory,
} from "@/lib/server/ohipWaitlistStore";
import { resetRateLimitState } from "@/lib/server/rateLimit";

// Synthetic test identity only.
const FIELDS = {
  fullName: "Test Person",
  email: "test.person@example.com",
  phone: "(613) 555-0100",
  contactMethod: "email",
  referralStatus: "not_yet",
  ontarioResident: true,
  requiredConsent: true,
};

function post(url: string, body: unknown, ip = "203.0.113.10") {
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://valisenmentalhealth.com", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

function registration(fields: Record<string, unknown> = FIELDS) {
  return {
    submissionId: crypto.randomUUID(),
    fields,
    requiredConsentVersion: OHIP_REQUIRED_CONSENT.version,
    turnstileToken: "test-token",
    website: "",
  };
}

const REGISTER_URL = "https://valisenmentalhealth.com/api/ohip-waitlist";
const WITHDRAW_URL = "https://valisenmentalhealth.com/api/ohip-waitlist/withdraw";

describe("OHIP waitlist validation", () => {
  it("accepts the minimum necessary fields with one required consent, unchecked by default", () => {
    expect(EMPTY_OHIP_WAITLIST.requiredConsent).toBe(false);
    expect(OHIP_REQUIRED_CONSENT.text).toMatch(/private, fee-based psychotherapy services, which are not covered by OHIP/);
    expect(OHIP_REQUIRED_CONSENT.text).toMatch(/unsubscribe .* without affecting my place on the waitlist/);
    const result = validateOhipWaitlist(FIELDS);
    expect(result.ok).toBe(true);
    if (result.ok) expect(Object.keys(result.data).sort()).toEqual(Object.keys(EMPTY_OHIP_WAITLIST).sort());
  });

  it("drops unexpected fields such as health card numbers or symptoms", () => {
    const result = validateOhipWaitlist({ ...FIELDS, healthCard: "1234-567-890", symptoms: "synthetic" });
    expect(result.ok && "healthCard" in result.data).toBe(false);
    expect(result.ok && "symptoms" in result.data).toBe(false);
  });

  it.each([
    [{ email: "not-an-email" }, "email"],
    [{ phone: "555" }, "phone"],
    [{ fullName: "" }, "fullName"],
    [{ contactMethod: "fax" }, "contactMethod"],
    [{ referralStatus: "maybe" }, "referralStatus"],
    [{ ontarioResident: false }, "ontarioResident"],
    [{ requiredConsent: false }, "requiredConsent"],
    [{ requiredConsent: "true" }, "requiredConsent"],
  ])("rejects %o", (change, field) => {
    const result = validateOhipWaitlist({ ...FIELDS, ...change });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors)).toContain(field);
  });

  it("ignores a stale separate optional-consent field", () => {
    const result = validateOhipWaitlist({ ...FIELDS, optionalConsent: false });
    expect(result.ok && "optionalConsent" in result.data).toBe(false);
  });
});

describe("OHIP waitlist storage and API", () => {
  beforeEach(() => {
    vi.stubEnv("OHIP_WAITLIST_ENABLED", "true");
    vi.stubEnv("OHIP_WAITLIST_STORE", "memory");
    vi.stubEnv("OHIP_WAITLIST_ENCRYPTION_KEY", randomBytes(32).toString("base64"));
    resetOhipWaitlistMemory();
    resetRateLimitState();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("stays closed unless explicitly enabled and keyed", async () => {
    vi.stubEnv("OHIP_WAITLIST_ENABLED", "false");
    expect(ohipWaitlistReadiness().enabled).toBe(false);
    expect(await (await status()).json()).toEqual({ open: false });
    expect((await register(post(REGISTER_URL, registration()))).status).toBe(503);
    vi.stubEnv("OHIP_WAITLIST_ENABLED", "true");
    vi.stubEnv("OHIP_WAITLIST_ENCRYPTION_KEY", "too-short");
    expect(ohipWaitlistReadiness().enabled).toBe(false);
  });

  it("encrypts fields with authenticated, record-bound encryption", () => {
    const ciphertext = encryptField("test.person@example.com", "record-a", "email");
    expect(ciphertext).not.toContain("example.com");
    expect(decryptField(ciphertext, "record-a", "email")).toBe("test.person@example.com");
    expect(() => decryptField(ciphertext, "record-b", "email")).toThrow();
    const tampered = ciphertext.slice(0, -2) + (ciphertext.endsWith("A") ? "BB" : "AA");
    expect(() => decryptField(tampered, "record-a", "email")).toThrow();
  });

  it("registers, records consent choices and never logs personal information", async () => {
    const logs = [vi.spyOn(console, "log"), vi.spyOn(console, "error"), vi.spyOn(console, "warn")];
    const response = await register(post(REGISTER_URL, registration()));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.withdrawalToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(JSON.stringify(body)).not.toContain("example.com");

    const [row] = await listWaitlistForAdmin("memory");
    expect(row).toMatchObject({ fullName: "Test Person", email: "test.person@example.com", status: "active", privateOptionsContact: true });
    for (const spy of logs) expect(JSON.stringify(spy.mock.calls)).not.toMatch(/Test Person|example\.com|555-0100/);
  });

  it("rejects cross-origin posts, honeypots, stale consent wording and invalid fields", async () => {
    const crossOrigin = new NextRequest(REGISTER_URL, { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://evil.example" }, body: JSON.stringify(registration()) });
    expect((await register(crossOrigin)).status).toBe(403);
    expect((await register(post(REGISTER_URL, { ...registration(), website: "spam" }))).status).toBe(400);
    expect((await register(post(REGISTER_URL, { ...registration(), requiredConsentVersion: "old" }))).status).toBe(400);
    const invalid = await register(post(REGISTER_URL, registration({ ...FIELDS, requiredConsent: false })));
    expect(invalid.status).toBe(422);
    expect((await invalid.json()).errors).toHaveProperty("requiredConsent");
    expect(await listWaitlistForAdmin("memory")).toHaveLength(0);
  });

  it("rate-limits repeated registrations from one address", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 7; i++) statuses.push((await register(post(REGISTER_URL, registration(), "198.51.100.7"))).status);
    expect(statuses.slice(0, 5).every((code) => code === 200)).toBe(true);
    expect(statuses.at(-1)).toBe(429);
  });

  it("unsubscribes from private-service messages without affecting the waitlist, then fully withdraws and deletes identifiers", async () => {
    const { withdrawalToken } = await (await register(post(REGISTER_URL, registration()))).json();

    const optional = await withdraw(post(WITHDRAW_URL, { token: withdrawalToken, scope: "private_options_contact" }));
    expect(optional.status).toBe(200);
    let [row] = await listWaitlistForAdmin("memory");
    expect(row).toMatchObject({ status: "active", privateOptionsContact: false, email: "test.person@example.com" });

    expect((await withdraw(post(WITHDRAW_URL, { token: withdrawalToken, scope: "all" }))).status).toBe(200);
    [row] = await listWaitlistForAdmin("memory");
    expect(row).toMatchObject({ status: "withdrawn", fullName: "—", email: "—", phone: "—" });

    expect((await withdraw(post(WITHDRAW_URL, { token: withdrawalToken, scope: "all" }))).status).toBe(404);
    expect((await withdraw(post(WITHDRAW_URL, { token: "short", scope: "all" }))).status).toBe(400);
    expect((await withdraw(post(WITHDRAW_URL, { token: withdrawalToken, scope: "everything" }))).status).toBe(400);
  });
});
