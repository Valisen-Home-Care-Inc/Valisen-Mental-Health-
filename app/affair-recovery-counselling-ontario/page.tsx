import CouplesPage from "@/components/CouplesPage";
import { getCouplesPage } from "@/lib/couplesPages";
import { pageMetadata } from "@/lib/seo";

const page = getCouplesPage("affair-recovery-counselling-ontario");

export const metadata = pageMetadata({
  path: `/${page.slug}`,
  title: page.title,
  description: page.metaDescription,
  absoluteTitle: true,
});

export default function Page() {
  return <CouplesPage page={page} />;
}
