import { describe, expect, it } from "vitest";
import { YOUTH_THERAPY, therapistForRequest } from "@/lib/intake";
import { ALL_CONSULTATION_THERAPISTS, isRequestOnlyTherapist } from "@/lib/consultationSchedules";
import { getActiveTherapists, getTherapistBySlug, seesYouth } from "@/lib/therapists";

describe("requests for someone under 18", () => {
  it("only ever go to a therapist who sees children and teens", () => {
    for (const chosen of ["", "flexible", ...getActiveTherapists().map(({ slug }) => slug)]) {
      const slug = therapistForRequest(YOUTH_THERAPY, chosen);
      expect(seesYouth(getTherapistBySlug(slug)), chosen).toBe(true);
    }
  });

  it("leave every other request as the visitor made it", () => {
    expect(therapistForRequest("Individual Therapy", "tim-kahtava")).toBe("tim-kahtava");
    expect(therapistForRequest("Individual Therapy", "")).toBe("flexible");
  });
});

it("never offers Rachel Chen in the instant-booking calendar", () => {
  expect(isRequestOnlyTherapist("rachel-chen")).toBe(true);
  expect(ALL_CONSULTATION_THERAPISTS).not.toContain("rachel-chen");
});
