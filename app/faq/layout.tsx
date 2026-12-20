import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Mental Health FAQ | Therapy Questions Answered | Valisen Ottawa" },
  description:
    "Clear answers about signs of anxiety and depression, finding a therapist in Ottawa, what therapy costs, insurance coverage, and what to expect from sessions.",
  keywords: [
    "am I depressed",
    "do I have anxiety",
    "signs of depression",
    "anxiety symptoms",
    "how to find a therapist Ottawa",
    "therapy cost Ottawa",
    "does insurance cover therapy Ontario",
    "CBT vs EMDR vs DBT",
    "how long does therapy take",
    "Registered Psychotherapist vs Registered Social Worker",
    "therapy FAQ Ottawa",
    "mental health questions Ottawa",
  ],
  openGraph: {
    title: "Mental Health FAQ | Valisen Mental Health Ottawa",
    description:
      "Clear, professionally written answers to the most common questions about therapy, mental health signs, insurance, and getting started.",
    type: "website",
    url: "https://valisenmentalhealth.com/faq",
  },
  alternates: {
    canonical: "https://valisenmentalhealth.com/faq",
  },
};

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
