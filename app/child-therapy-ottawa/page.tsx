import { notFound } from "next/navigation";
import SpecialtyPage from "@/components/SpecialtyPage";
import { getSpecialty, isSpecialtyLive } from "@/lib/specialties";
import { pageMetadata } from "@/lib/seo";

const specialty = getSpecialty("child-therapy-ottawa")!;

export const metadata = pageMetadata({
  path: `/${specialty.slug}`,
  title: specialty.title,
  description: specialty.metaDescription,
  absoluteTitle: true,
});

export default function Page() {
  // Offline whenever no accepting therapist sees this age group.
  if (!isSpecialtyLive(specialty)) notFound();
  return <SpecialtyPage specialty={specialty} />;
}
