import SpecialtyPage from "@/components/SpecialtyPage";
import { getSpecialty } from "@/lib/specialties";
import { pageMetadata } from "@/lib/seo";

const specialty = getSpecialty("relationship-counselling-ottawa")!;

export const metadata = pageMetadata({
  path: `/${specialty.slug}`,
  title: specialty.title,
  description: specialty.metaDescription,
  absoluteTitle: true,
});

export default function Page() {
  return <SpecialtyPage specialty={specialty} />;
}
