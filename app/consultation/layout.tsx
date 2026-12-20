import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/consultation",
  title: "Book a Free Therapy Consultation | Valisen Mental Health",
  description:
    "Request a free 20-minute phone consultation with a Valisen therapist. Send your request any time. Online therapy across Ontario, with evening and weekend times.",
  absoluteTitle: true,
});

export default function ConsultationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
