import { notFound } from "next/navigation";
import SpecialtyPage from "@/components/SpecialtyPage";
import { getSpecialty, isSpecialtyLive } from "@/lib/specialties";
import { pageMetadata } from "@/lib/seo";

const specialty = getSpecialty("social-anxiety-therapy-ontario")!;

export const metadata = pageMetadata({
  path: `/${specialty.slug}`,
  title: specialty.title,
  description: specialty.metaDescription,
  absoluteTitle: true,
  noindex: specialty.searchRelease === "deferred",
});

export default function Page() {
  if (!isSpecialtyLive(specialty)) notFound();
  return <SpecialtyPage specialty={specialty} />;
}
