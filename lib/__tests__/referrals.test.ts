import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const { save, verify, notify } = vi.hoisted(() => ({ save: vi.fn(), verify: vi.fn(), notify: vi.fn() }));
vi.mock("next/server", async importOriginal => ({ ...await importOriginal<typeof import("next/server")>(), after: (task: () => void) => task() }));
vi.mock("@/lib/server/referralEmail", () => ({ notifyReferralTeam: notify }));
vi.mock("@/lib/server/supabaseServer", () => ({ callSupabaseRpc: save, isCheckpointDatabaseConfigured: () => true }));
vi.mock("@/lib/server/turnstile", () => ({ verifyTurnstile: verify }));
import { POST } from "@/app/api/referrals/route";
import { EMPTY_REFERRAL, REFERRAL_CONSENT_VERSION, REFERRAL_CONSENT, validateReferral } from "@/lib/referrals";
import { resetRateLimitState } from "@/lib/server/rateLimit";
import { isSensitiveGoogleAdsMarketingPath, shouldLoadSiteAnalytics } from "@/lib/analyticsBoundary";

const fields = { ...EMPTY_REFERRAL, providerName: "Test Provider", providerRole: "Nurse", organization: "Test Clinic", providerPhone: "613-555-0101", patientName: "Synthetic Patient", patientPhone: "613-555-0102", consent: true };
const envelope = () => ({ fields, submissionId: "c1b0a5d4-1963-4f79-bdf4-83ac944fe308", consentVersion: REFERRAL_CONSENT_VERSION, turnstileToken: "synthetic-token", website: "" });
function request(body: unknown = envelope(), origin = "https://valisenmentalhealth.com") {
  return new NextRequest("https://valisenmentalhealth.com/api/referrals", { method: "POST", headers: { "content-type": "application/json", origin }, body: JSON.stringify(body) });
}
beforeEach(() => {
  vi.stubEnv("SECURE_PROVIDER_REFERRALS_ENABLED", "true");
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "synthetic"); vi.stubEnv("TURNSTILE_SECRET_KEY", "synthetic");
  resetRateLimitState(); save.mockReset().mockResolvedValue("created");
  verify.mockReset().mockResolvedValue({ ok: true }); notify.mockReset();
});
afterEach(() => vi.unstubAllEnvs());

describe("provider referral intake", () => {
  it("requires authorization and the selected contact method", () => {
    expect(validateReferral(fields)).toEqual({ ok: true, data: fields });
    const result = validateReferral({ ...fields, contactMethod: "email", patientEmail: "", consent: false });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors).toMatchObject({ patientEmail: expect.any(String), consent: expect.any(String) });
    expect(validateReferral({ ...fields, therapist: "retired" }).ok).toBe(false);
    expect(validateReferral({ ...fields, providerRole: "x".repeat(201) }).ok).toBe(false);
  });
  it.each(["SECURE_PROVIDER_REFERRALS_ENABLED", "NEXT_PUBLIC_TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"])("fails closed without %s", async key => {
    vi.stubEnv(key, "");
    expect((await POST(request())).status).toBe(503);
    expect(save).not.toHaveBeenCalled();
  });
  it("rejects cross-origin, oversized, bot, invalid consent and invalid receipt requests", async () => {
    expect((await POST(request(envelope(), "https://other.invalid"))).status).toBe(403);
    expect((await POST(request({ notes: "x".repeat(13000) }))).status).toBe(413);
    expect((await POST(request({ ...envelope(), website: "bot" }))).status).toBe(400);
    expect((await POST(request({ ...envelope(), fields: { ...fields, consent: false } }))).status).toBe(422);
    expect((await POST(request({ ...envelope(), consentVersion: "old" }))).status).toBe(400);
    expect((await POST(request({ ...envelope(), submissionId: "-".repeat(36) }))).status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });
  it("requires verified Turnstile before storage", async () => {
    verify.mockResolvedValue({ ok: false, reason: "invalid" });
    expect((await POST(request())).status).toBe(400);
    expect(save).not.toHaveBeenCalled();
  });
  it("saves only validated fields and acknowledges only a durable receipt", async () => {
    const response = await POST(request({ ...envelope(), gclid: "not-stored", fields: { ...fields, reason: "not-stored", notes: "not-stored", patientEmail: "unused@example.invalid" } }));
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(save).toHaveBeenCalledWith("save_provider_coordination", {
      p_details: fields, p_id: envelope().submissionId, p_consent_statement: REFERRAL_CONSENT, p_consent_version: REFERRAL_CONSENT_VERSION,
    });
    expect(notify).toHaveBeenCalledExactlyOnceWith();
    save.mockResolvedValue("existing");
    expect((await POST(request())).status).toBe(200);
    expect(notify).toHaveBeenCalledOnce();
    save.mockResolvedValue(null);
    expect((await POST(request())).status).toBe(503);
    save.mockRejectedValue(new Error("private upstream failure"));
    const failed = await POST(request());
    expect(failed.status).toBe(503);
    expect(await failed.text()).not.toContain("private upstream failure");
  });
  it("rate limits repeated attempts", async () => {
    for (let i = 0; i < 10; i++) await POST(request());
    expect((await POST(request())).status).toBe(429);
    expect(save).toHaveBeenCalledTimes(10);
  });
});
it("excludes referral paths from advertising", () => {
  for (const path of ["/referrals", "/referrals/", "/referrals/therapists/ryann-simpson", "/referrals/privacy-policy"]) {
    expect(shouldLoadSiteAnalytics(path)).toBe(false);
    expect(isSensitiveGoogleAdsMarketingPath(path)).toBe(true);
  }
});
