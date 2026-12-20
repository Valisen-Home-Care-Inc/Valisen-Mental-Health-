import type { Metadata } from "next";
import { absoluteUrl, SITE_NAME } from "@/lib/siteConfig";

export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Valisen Mental Health — virtual psychotherapy in Ontario",
};

type PageMetadataInput = {
  /** Site-relative path; becomes the self-referencing canonical URL. */
  path: string;
  title: string;
  description: string;
  /** Use the title verbatim instead of the root " | Valisen…" template. */
  absoluteTitle?: boolean;
  noindex?: boolean;
  keywords?: string[];
  /** Open Graph locale, for pages written in another language. */
  locale?: string;
};

/**
 * Every indexable page must declare its own canonical. Without this, pages
 * inherit the root layout's metadata and Google may fold them into another URL.
 */
export function pageMetadata({
  path,
  title,
  description,
  absoluteTitle = false,
  noindex = false,
  keywords,
  locale = "en_CA",
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale,
      siteName: SITE_NAME,
      url,
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
    ...(noindex
      ? { robots: { index: false, follow: true, googleBot: { index: false, follow: true } } }
      : {}),
  };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Serialize JSON-LD safely for inline <script> tags. */
export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
