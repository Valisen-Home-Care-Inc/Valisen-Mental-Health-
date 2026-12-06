import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/consultation",
  title: "Book a Free 20-Minute Therapy Consultation | Valisen Mental Health",
  description:
    "Request a free 20-minute phone consultation with a Valisen therapist. Online requests are accepted 24/7, with evening and weekend appointments and virtual sessions across Ontario.",
  absoluteTitle: true,
});

export default function ConsultationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
