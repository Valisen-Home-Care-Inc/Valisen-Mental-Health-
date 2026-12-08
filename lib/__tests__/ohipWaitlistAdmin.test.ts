import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ authed: true, sameOrigin: true }));
vi.mock("@/lib/server/checkpointAdminAuth", () => ({
  requireCheckpointAdminApi: () =>
    auth.authed ? null : NextResponse.json({ error: "Authentication required." }, { status: 401 }),
  isCheckpointAdminMutationRequest: () => auth.sameOrigin,
}));

import { DELETE, PATCH } from "@/app/api/admin/checkpoints/ohip-waitlist/[id]/route";
import { OHIP_REQUIRED_CONSENT, type OhipWaitlistFields } from "@/lib/ohipWaitlist";
import { buildOhipWaitlistConfirmation } from "@/lib/server/ohipWaitlistAlert";
import {
  listWaitlistForAdmin,
  registerOnWaitlist,
  resetOhipWaitlistMemory,
} from "@/lib/server/ohipWaitlistStore";

// Synthetic identities only.
const PERSON: OhipWaitlistFields = {
  fullName: "Test Person",
  email: "test.person@example.com",
  phone: "(613) 555-0100",
  contactMethod: "email",
  referralStatus: "not_yet",
  ontarioResident: true,
  requiredConsent: true,
};

const url = (id: string) => `https://valisenmentalhealth.com/api/admin/checkpoints/ohip-waitlist/${id}`;
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const patch = (id: string, body: unknown) =>
  PATCH(
    new NextRequest(url(id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Origin: "https://valisenmentalhealth.com" },
      body: JSON.stringify(body),
    }),
    params(id),
  );
const del = (id: string) => DELETE(new NextRequest(url(id), { method: "DELETE" }), params(id));

async function seed(fields: Partial<OhipWaitlistFields> = {}) {
  await registerOnWaitlist({ ...PERSON, ...fields }, crypto.randomUUID(), "memory");
  const rows = await listWaitlistForAdmin("memory");
  return rows[rows.length - 1];
}

describe("OHIP waitlist staff actions", () => {
  beforeEach(() => {
    auth.authed = true;
    auth.sameOrigin = true;
    vi.stubEnv("OHIP_WAITLIST_ENABLED", "true");
    vi.stubEnv("OHIP_WAITLIST_STORE", "memory");
    vi.stubEnv("OHIP_WAITLIST_ENCRYPTION_KEY", randomBytes(32).toString("base64"));
    resetOhipWaitlistMemory();
  });
  afterEach(() => vi.unstubAllEnvs());

  it("new registrations start at stage New and are not tests", async () => {
    const row = await seed();
    expect(row.stage).toBe("new");
    expect(row.isTest).toBe(false);
    expect(row.fullName).toBe("Test Person");
  });

  it("requires an admin session and a same-origin request", async () => {
    const row = await seed();
    auth.authed = false;
    expect((await patch(row.id, { action: "update", stage: "contacted" })).status).toBe(401);
    expect((await del(row.id)).status).toBe(401);
    auth.authed = true;
    auth.sameOrigin = false;
    expect((await patch(row.id, { action: "update", stage: "contacted" })).status).toBe(403);
  });

  it("changes the stage and rejects unknown stages or ids", async () => {
    const row = await seed();
    const ok = await patch(row.id, { action: "update", stage: "referral_received" });
    expect(ok.status).toBe(200);
    expect(ok.headers.get("Cache-Control")).toContain("no-store");
    expect((await listWaitlistForAdmin("memory"))[0].stage).toBe("referral_received");
    expect((await patch(row.id, { action: "update", stage: "vip" })).status).toBe(400);
    expect((await patch(row.id, { action: "update" })).status).toBe(400);
    expect((await patch(row.id, { action: "explode" })).status).toBe(400);
    expect((await patch("not-a-uuid", { action: "update", stage: "new" })).status).toBe(404);
    expect((await patch(crypto.randomUUID(), { action: "update", stage: "new" })).status).toBe(404);
  });

  it("labels tests, excludes them from duplicate detection, and only deletes test entries", async () => {
    const real = await seed();
    const test = await seed();
    expect((await listWaitlistForAdmin("memory")).every((row) => row.possibleDuplicate)).toBe(true);

    expect((await del(real.id)).status).toBe(404);
    expect((await patch(test.id, { action: "update", isTest: true })).status).toBe(200);
    let rows = await listWaitlistForAdmin("memory");
    expect(rows.find((row) => row.id === test.id)?.isTest).toBe(true);
    expect(rows.some((row) => row.possibleDuplicate)).toBe(false);
    expect((await patch(test.id, { action: "update", isTest: "yes" })).status).toBe(400);

    expect((await del(test.id)).status).toBe(200);
    rows = await listWaitlistForAdmin("memory");
    expect(rows.map((row) => row.id)).toEqual([real.id]);
  });

  it("removal deletes identifiers and can only happen once", async () => {
    const row = await seed();
    expect((await patch(row.id, { action: "remove" })).status).toBe(200);
    const [removed] = await listWaitlistForAdmin("memory");
    expect(removed.status).toBe("withdrawn");
    expect([removed.fullName, removed.email, removed.phone]).toEqual(["—", "—", "—"]);
    expect(removed.privateOptionsContact).toBe(false);
    expect((await patch(row.id, { action: "remove" })).status).toBe(404);
  });

  it("refuses changes while the waitlist is disabled", async () => {
    const row = await seed();
    vi.stubEnv("OHIP_WAITLIST_ENABLED", "false");
    expect((await patch(row.id, { action: "update", stage: "contacted" })).status).toBe(503);
  });
});

describe("OHIP waitlist registrant confirmation email", () => {
  it("goes only to the registrant, carries the private link and no other personal details", () => {
    const token = "A".repeat(43);
    const message = buildOhipWaitlistConfirmation({ to: "test.person@example.com", withdrawalToken: token, contactMethod: "phone" });
    expect(message.to).toBe("test.person@example.com");
    expect(message.subject).toContain("OHIP psychotherapy waitlist");
    expect(message.text).toContain(`https://valisenmentalhealth.com/ohip-psychotherapy/withdraw#t=${token}`);
    expect(message.text).toContain("1-343-633-0032");
    expect(message.text).toContain("by phone");
    expect(message.text).toContain("does not book an appointment");
    expect(message.text).not.toContain("Test Person");
    expect(message.text).not.toContain("555-0100");
    expect(message.text).not.toContain(OHIP_REQUIRED_CONSENT.version);
  });
});
