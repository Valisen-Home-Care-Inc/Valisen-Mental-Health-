import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { INSURER_OPTIONS, isInsurerOption } from "@/lib/consultation";
import { consumeInsurerChoice, saveInsurerChoice } from "@/lib/insurerHandoff";
import {
  CLINIC_ACTIVATIONS,
  INSURERS,
  directBillingProviderNames,
  getInsurer,
  insurerAnswer,
  resolveInsurers,
  type InsurerId,
} from "@/lib/insuranceProviders";
import { getTherapistBySlug } from "@/lib/therapists";

const idsWith = (status: string) => INSURERS.filter((insurer) => insurer.status === status).map((insurer) => insurer.id);

describe("insurer configuration", () => {
  it("only activates insurers with a real past date and designations the platform accepts", () => {
    for (const [id, activation] of Object.entries(CLINIC_ACTIVATIONS)) {
      const insurer = getInsurer(id as InsurerId);
      expect(insurer.platform, id).not.toBe("none");
      expect(activation.verifiedAt, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Date.parse(activation.verifiedAt), id).toBeLessThanOrEqual(Date.now());
      expect(activation.designations.length, id).toBeGreaterThan(0);
      for (const designation of activation.designations) {
        // TELUS has no separate RP (Qualifying) row, so check it against RP.
        const platformRow = designation === "RP (Qualifying)" ? "RP" : designation;
        expect(insurer.platformDesignations, `${id}: ${designation}`).toContain(platformRow);
      }
    }
  });

  it("matches the TELUS chart exceptions and never lists GreenShield or Medavie as TELUS insurers", () => {
    expect(getInsurer("people-corporation").platformDesignations).toEqual(["RSW"]);
    expect(getInsurer("uv-insurance").platformDesignations).toEqual(["RP"]);
    expect(getInsurer("manion").platformDesignations).toEqual(["RP"]);
    // TELUS doesn't list these two for therapy in Ontario.
    expect(INSURERS.map((insurer) => insurer.displayName).filter((name) => /quikcard|pbas|drawbridge/i.test(name))).toEqual([]);
    expect(idsWith("unsupported")).toEqual(["rwam", "mdm"]);
    expect(idsWith("receipt")).toEqual(["greenshield", "medavie-blue-cross"]);
    expect(INSURERS.filter((insurer) => insurer.platform === "telus-eclaims")).toHaveLength(36);
    expect(getInsurer("sun-life").platform).toBe("sun-life-connect");
  });

  it("bills every TELUS insurer that accepts our professions, and no others", () => {
    const telus = INSURERS.filter((insurer) => insurer.platform === "telus-eclaims");
    for (const insurer of telus) {
      const expected = insurer.platformDesignations.length > 0 && insurer.id !== "gpm";
      expect(insurer.status === "active", insurer.id).toBe(expected);
      if (expected) expect(insurer.activeDesignations, insurer.id).toEqual(insurer.platformDesignations);
    }
    expect(telus.filter((insurer) => insurer.status === "active")).toHaveLength(33);
    expect(insurerAnswer(getInsurer("manulife")).claim).toMatch(/^Yes/);
    expect(idsWith("pending")).toEqual(["gpm"]);
    expect(directBillingProviderNames()).toBe("Sun Life, Canada Life, Manulife and other insurers");
  });

  it("never claims direct billing for an unconfirmed insurer", () => {
    for (const insurer of INSURERS.filter((item) => item.status !== "active")) {
      const answer = insurerAnswer(insurer);
      expect(answer.claim, insurer.id).toMatch(/^(Maybe|No)\./);
      expect(answer.claim, insurer.id).toContain("receipt");
      expect(insurer.verifiedAt, insurer.id).toBeNull();
    }
  });

  it("says so when an insurer pays the patient instead of the clinic", () => {
    const paysPatient = INSURERS.filter((insurer) => insurer.paysPatient);
    expect(paysPatient.map((insurer) => insurer.id)).toEqual(["ccwu", "liuna-183", "liuna-506"]);
    for (const insurer of paysPatient) expect(insurerAnswer(insurer).claim, insurer.id).toContain("pays you, not us");
  });

  it("activates an insurer from one entry, without including RP (Qualifying)", () => {
    const list = resolveInsurers({
      ...CLINIC_ACTIVATIONS,
      manulife: { verifiedAt: "2026-12-01", designations: ["RP", "RSW"] },
    });
    const manulife = list.find((insurer) => insurer.id === "manulife")!;
    expect(manulife.status).toBe("active");
    expect(insurerAnswer(manulife).claim).toMatch(/^Yes/);
    expect(insurerAnswer(manulife).therapists).toContain("If your therapist is an RP (Qualifying), ask us first.");
  });

  it("tells patients to check while some therapists are still being added", () => {
    for (const activation of Object.values(CLINIC_ACTIVATIONS)) {
      for (const slug of activation.awaitingTherapists ?? []) expect(getTherapistBySlug(slug), slug).toBeDefined();
    }
    const sunLife = resolveInsurers({
      "sun-life": { verifiedAt: "2026-12-20", designations: ["RP", "RSW"], awaitingTherapists: ["rachel-chen"] },
    })[0];
    expect(insurerAnswer(sunLife).therapists).toContain("check with us about yours");
    expect(insurerAnswer({ ...sunLife, awaitingTherapists: [] }).therapists).not.toContain("check with us about yours");
  });

  it("keeps sentences readable as more insurers are activated", () => {
    const pick = (...ids: InsurerId[]) => ids.map(getInsurer);
    expect(directBillingProviderNames("en", pick("sun-life"))).toBe("Sun Life");
    expect(directBillingProviderNames("en", pick("sun-life", "canada-life"))).toBe("Sun Life and Canada Life");
    expect(directBillingProviderNames("en", pick("sun-life", "canada-life", "manulife", "beneva"))).toBe(
      "Sun Life, Canada Life, Manulife and other insurers",
    );
    expect(directBillingProviderNames("en", pick("sun-life", "canada-life", "canada-life-pshcp"))).toBe("Sun Life and Canada Life");
    expect(directBillingProviderNames("fr", pick("sun-life", "canada-life"))).toBe("Sun Life et Canada Life");
  });
});

describe("insurer on the consultation form", () => {
  function memoryStorage() {
    const values = new Map<string, string>();
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
    };
  }

  it("accepts every listed insurer and nothing typed in", () => {
    for (const insurer of INSURERS) expect(isInsurerOption(insurer.displayName), insurer.id).toBe(true);
    for (const option of INSURER_OPTIONS) expect(isInsurerOption(option)).toBe(true);
    expect(isInsurerOption("Green Shield")).toBe(true);
    expect(isInsurerOption("Policy 12345")).toBe(false);
    expect(new Set(INSURER_OPTIONS).size).toBe(INSURER_OPTIONS.length);
  });

  it("hands the choice over once, then forgets it", () => {
    const storage = memoryStorage();
    saveInsurerChoice(storage, "Manulife", 1_000);
    expect(consumeInsurerChoice(storage, isInsurerOption, 2_000)).toBe("Manulife");
    expect(consumeInsurerChoice(storage, isInsurerOption, 2_000)).toBeNull();
    saveInsurerChoice(storage, "Manulife", 1_000);
    expect(consumeInsurerChoice(storage, isInsurerOption, 1_000 + 2 * 60 * 60 * 1000)).toBeNull();
    saveInsurerChoice(storage, "Policy 12345", 1_000);
    expect(consumeInsurerChoice(storage, isInsurerOption, 2_000)).toBeNull();
  });

  it("keeps the insurer out of links and analytics in the finder", () => {
    const source = readFileSync("components/InsurerFinder.tsx", "utf8");
    expect(source).not.toMatch(/trackFunnelEvent|dataLayer|gtag|[?&]insurer=|location/);
    expect(source).toContain("href={bookingHref}");
  });
});
