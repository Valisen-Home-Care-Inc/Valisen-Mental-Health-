import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Request a Free Private Therapy Consultation",
  description: "Request a free phone consultation with an Ontario therapist or ask the Valisen intake team for help choosing.",
  alternates: { canonical: "/consultation" },
  robots: { index: false, follow: true },
};

export default function ConsultationLayout({children}: {children: React.ReactNode}) {
  return children;
}
