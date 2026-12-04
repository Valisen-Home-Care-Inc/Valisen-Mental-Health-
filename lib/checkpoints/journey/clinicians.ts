import { formatTherapySession, getAcceptingTherapists } from "@/lib/therapists";
import { buildClinicianReassurance } from "./clinicianReassurance";
import type { JourneyClinician } from "./conversionModel";

export function checkpointClinicians(): JourneyClinician[] {
  return getAcceptingTherapists().map(person => ({
    slug: person.slug, name: person.name, credential: person.credentialSummary,
    photo: person.photo || "", photoPosition: person.photoPosition, languages: person.languages,
    tags: person.matching.concernTags,
    couples: person.matching.populations.includes("couples"),
    fee: formatTherapySession(person), registration: person.credentials,
    consultationMinutes: person.consultationDurationMinutes,
    reassurance: buildClinicianReassurance(person, person.matching.populations.includes("couples")),
  }));
}
