import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TherapistProfile from "@/components/TherapistProfile";
import { breadcrumbSchema, jsonLd } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/lib/siteConfig";
import { getTherapistBySlug, regulatoryCollege, therapists } from "@/lib/therapists";

const COLLEGE_NAMES = {
  CRPO: "College of Registered Psychotherapists of Ontario",
  OCSWSSW: "Ontario College of Social Workers and Social Service Workers",
} as const;

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return therapists.map((therapist) => ({
    slug: therapist.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const therapist = getTherapistBySlug(slug);

  if (!therapist) {
    return {
      title: "Therapist Profile - Valisen Mental Health",
    };
  }

  const url = absoluteUrl(therapist.profileUrl);
  const photo = therapist.photo
    ? [{ url: therapist.photo, alt: `${therapist.name}, ${therapist.credentialSummary}` }]
    : undefined;
  return {
    title: { absolute: therapist.seo.title },
    description: therapist.seo.description,
    keywords: therapist.seo.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: `${therapist.name}, ${therapist.credentials}`,
      description: therapist.seo.description,
      url,
      type: "profile",
      siteName: SITE_NAME,
      locale: "en_CA",
      ...(photo ? { images: photo } : {}),
    },
    twitter: {
      card: "summary",
      title: `${therapist.name}, ${therapist.credentials}`,
      description: therapist.seo.description,
      ...(therapist.photo ? { images: [therapist.photo] } : {}),
    },
  };
}

export default async function TherapistPage({ params }: PageProps) {
  const { slug } = await params;
  const therapist = getTherapistBySlug(slug);

  if (!therapist) {
    notFound();
  }

  // Only facts shown on the page itself: no ratings, reviews or endorsements.
  const college = regulatoryCollege(therapist);
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl(therapist.profileUrl),
    inLanguage: "en-CA",
    mainEntity: {
      "@type": "Person",
      "@id": `${absoluteUrl(therapist.profileUrl)}#person`,
      name: therapist.name,
      jobTitle: therapist.credentialSummary,
      description: therapist.cardStatement,
      ...(therapist.photo ? { image: absoluteUrl(therapist.photo) } : {}),
      knowsLanguage: therapist.languages,
      knowsAbout: therapist.specialties,
      worksFor: { "@id": `${absoluteUrl("/")}/#organization` },
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "Professional registration",
        name: therapist.credentialSummary,
        recognizedBy: { "@type": "Organization", name: COLLEGE_NAMES[college] },
      },
    },
  };
  const breadcrumbs = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Therapists", path: "/therapists" },
    { name: therapist.name, path: therapist.profileUrl },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(profileSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbs) }} />
      <TherapistProfile therapist={therapist} />
    </>
  );
}
