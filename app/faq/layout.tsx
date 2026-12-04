import type { Metadata } from "next";
import { clinic } from "@/lib/clinic";

const title = "Frequently asked questions about therapy in Ontario";
const description = "Find answers about symptoms, therapist credentials, Ontario private psychotherapy fees, insurance, virtual appointments and getting started at Valisen.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${clinic.url}/faq` },
  openGraph: { title, description, url: `${clinic.url}/faq`, type: "website", images: ["/valisen-logo.png"] },
};

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
