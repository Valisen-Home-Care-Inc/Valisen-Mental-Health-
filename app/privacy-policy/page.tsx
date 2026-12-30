import type { Metadata } from "next";
import PrivacyPolicyContent from "@/components/PrivacyPolicyContent";
import SiteShell from "@/components/site/SiteShell";

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy | Valisen Mental Health" },
  description:
    "Valisen Mental Health's Privacy Policy. How we collect, use, protect and disclose your personal health information under PIPEDA and PHIPA (Ontario).",
  alternates: { canonical: "https://valisenmentalhealth.com/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return <SiteShell skin><PrivacyPolicyContent /></SiteShell>;
}
