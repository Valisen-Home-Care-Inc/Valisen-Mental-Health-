import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { callRequestPayload } from "@/lib/checkpoints/journey/conversionModel";
import { parseCheckpointCallRequest } from "@/lib/checkpoints/journey/requestContract";
import { checkpointClinicians } from "@/lib/checkpoints/journey/clinicians";
import { hasPrivatePayAcknowledgement, PRIVATE_PAY_ACKNOWLEDGEMENT, privatePayAcknowledgementFields } from "@/lib/privatePayAcknowledgement";
import { getActiveTherapists } from "@/lib/therapists";
import { OCEAN_OHIP_PHYSICIAN_PSYCHOTHERAPY_EREFERRAL_URL, OCEAN_PSYCHOTHERAPY_EREFERRAL_URL, CLINIC_CONTACT } from "@/lib/siteConfig";
import { pageMetadata } from "@/lib/seo";

describe("private psychotherapy acknowledgement", () => {
  it("uses the exact clinic wording and requires the current version", () => {
    expect(PRIVATE_PAY_ACKNOWLEDGEMENT).toBe(
      "I understand that this is a private psychotherapy service that is not covered by OHIP. I understand that I am responsible for applicable fees, including amounts not covered by my insurance provider.",
    );
    expect(hasPrivatePayAcknowledgement({ ...privatePayAcknowledgementFields() })).toBe(true);
    expect(hasPrivatePayAcknowledgement({ privatePayAcknowledged: true })).toBe(false);
    expect(hasPrivatePayAcknowledgement({})).toBe(false);
  });

  it("is enforced by the checkpoint call request contract", () => {
    const person = checkpointClinicians().find((p) => p.slug === "meryem-ibrahim");
    const base = { sessionId: crypto.randomUUID(), clientSubmissionId: crypto.randomUUID(), formStartedAt: Date.now() - 5_000, turnstileToken: "t" };
    const draft = { firstName: "Alex", phone: "(613) 555-0123", message: "", consent: true };
    const without = { ...callRequestPayload(draft, "VMH-25", person, "Arabic", "individual"), ...base };
    expect(parseCheckpointCallRequest(without).error).toMatch(/not covered by OHIP/);
    const withAck = { ...callRequestPayload({ ...draft, privatePayAcknowledged: true }, "VMH-25", person, "Arabic", "individual"), ...base };
    expect(parseCheckpointCallRequest(withAck).error).toBeUndefined();
  });
});

describe("public roster and referral configuration", () => {
  it("no longer lists the former clinician anywhere public", () => {
    expect(getActiveTherapists().map((t) => t.slug)).not.toContain("wilfred-bengnwi");
    expect(JSON.stringify(sitemap())).not.toMatch(/wilfred/i);
  });

  it("keeps the OHIP pathway off the private-psychotherapy Ocean form", () => {
    expect(OCEAN_PSYCHOTHERAPY_EREFERRAL_URL).toBe("https://ocean.cognisantmd.com/eRequest/2d4f4828-b143-43e5-b5ca-c03a4746fcdf");
    expect(OCEAN_OHIP_PHYSICIAN_PSYCHOTHERAPY_EREFERRAL_URL).toBeNull();
    expect(CLINIC_CONTACT.faxDisplay).toBe("1-343-633-0032");
  });
});

describe("technical SEO", () => {
  it("lists each public page once on the canonical host, including the new pages", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.every((url) => url.startsWith("https://valisenmentalhealth.com"))).toBe(true);
    for (const path of ["/ohip-psychotherapy", "/contact", "/referrals", "/insurance", "/faq/languages-offered"]) {
      expect(urls).toContain(`https://valisenmentalhealth.com${path}`);
    }
    for (const privatePath of ["/admin", "/thank-you", "/quiz", "/welcome", "/ohip-psychotherapy/withdraw", "/c/"]) {
      expect(urls.some((url) => url.includes(privatePath))).toBe(false);
    }
  });

  it("gives every page a self-referencing canonical", () => {
    const meta = pageMetadata({ path: "/contact", title: "Contact", description: "d" });
    expect(meta.alternates?.canonical).toBe("https://valisenmentalhealth.com/contact");
    expect((meta.openGraph as { url?: string }).url).toBe("https://valisenmentalhealth.com/contact");
    expect(pageMetadata({ path: "/x", title: "t", description: "d", noindex: true }).robots).toMatchObject({ index: false, follow: true });
  });

  it("points crawlers at the sitemap and keeps APIs out", () => {
    const rules = robots();
    expect(rules.sitemap).toBe("https://valisenmentalhealth.com/sitemap.xml");
    expect(JSON.stringify(rules.rules)).toContain("/api/");
  });
});
