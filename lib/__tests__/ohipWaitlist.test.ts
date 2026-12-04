import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/ohip-waitlist/route";
import { shouldLoadSiteAnalytics } from "@/lib/analyticsBoundary";
import { resetRateLimitState } from "@/lib/server/rateLimit";

const mocks = vi.hoisted(() => ({ db: vi.fn(), enabled: vi.fn(), verify: vi.fn() }));
vi.mock("@/lib/server/ohipWaitlist", () => ({ waitlistEnabled: mocks.enabled, waitlistDigest: () => "a".repeat(64) }));
vi.mock("@/lib/server/turnstile", () => ({ verifyTurnstile: mocks.verify }));
vi.mock("@/lib/server/supabaseServer", () => ({ callSupabaseRpc: mocks.db }));
const origin = "https://valisenmentalhealth.com";
const fixture = {
  name: "Synthetic Test", method: "email", contact: "QA@example.invalid",
  location: "Ontario", healthCard: "Unsure", provider: "No", consent: true,
  token: "synthetic", requestId: "00000000-0000-4000-8000-000000000001",
};
const submit = (body: unknown = fixture, from = origin) => POST(new NextRequest(origin + "/api/ohip-waitlist", {
  method: "POST", headers: { "content-type": "application/json", origin: from }, body: JSON.stringify(body),
}));
describe("OHIP waitlist", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    resetRateLimitState();
    mocks.enabled.mockReturnValue(true);
    mocks.verify.mockResolvedValue({ ok: true });
    mocks.db.mockResolvedValue("received");
  });
  it("sends only normalized coordination data and consent version to storage", async () => {
    const response = await submit();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(await response.text()).not.toContain("example.invalid");
    expect(mocks.db).toHaveBeenCalledWith("submit_ohip_waitlist", {
      p_entry: { name: fixture.name, method: "email", contact: "qa@example.invalid", location: "Ontario", healthCard: "Unsure", provider: "No" },
      p_version: "2026-12-04", p_bucket: "a".repeat(64),
    });
  });
  it("rejects extra sensitive data, invalid contact and missing consent", async () => {
    for (const override of [{ number: "synthetic" }, { consent: false }, { contact: "invalid" }, { location: "unknown" }]) {
      expect((await submit({ ...fixture, ...override })).status).toBe(400);
    }
    expect(mocks.verify).not.toHaveBeenCalled();
    expect(mocks.db).not.toHaveBeenCalled();
  });
  it("rejects cross-origin requests, disabled forms and invalid bot challenges", async () => {
    expect((await submit(fixture,"https://example.invalid")).status).toBe(403);
    mocks.enabled.mockReturnValueOnce(false);
    expect((await submit()).status).toBe(503);
    mocks.verify.mockResolvedValueOnce({ ok: false, reason: "invalid" });
    expect((await submit()).status).toBe(400);
    expect(mocks.db).not.toHaveBeenCalled();
  });
  it("reports storage failure and durable throttling", async () => {
    mocks.db.mockRejectedValueOnce(new Error("internal fixture"));
    expect((await submit()).status).toBe(503);
    mocks.db.mockResolvedValueOnce("limited");
    expect((await submit()).status).toBe(429);
    expect(shouldLoadSiteAnalytics("/ohip-therapy")).toBe(false);
  });
});
