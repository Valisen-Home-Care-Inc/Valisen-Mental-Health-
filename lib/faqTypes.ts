/** Shape of an article under /faq/. */
export type PageSection = {
  h2?: string;
  paragraphs: string[];
  callout?: string; // highlighted note block
  /** Named points, such as strategies or patterns, after the paragraphs. */
  points?: Array<{ title: string; body: string }>;
  /** Conditions that can look alike, side by side. */
  lookalikes?: Array<{ name: string; overlap: string; clue: string }>;
  /** Live fee and comparison tables, rendered after the paragraphs. */
  table?: "valisen-fees" | "provider-comparison" | "benefits-examples";
  internalLinks?: Array<{ href: string; label: string }>;
};

export type FAQPageEntry = {
  question: string;
  category: string;
  categorySlug: string;
  metaTitle: string;
  metaDescription: string;
  intro: string;
  sections: PageSection[];
  relatedSlugs: string[];
  updatedDate: string;
  /** Only for articles added after the first set. */
  publishedDate?: string;
  /** Short extra questions shown at the end of the article. */
  faqs?: Array<{ question: string; answer: string }>;
  sources?: Array<{ label: string; href: string }>;
  /** Ends the article with matching therapists and the booking form itself. */
  booking?: { audience: "adhd"; heading: string; intro: string };
  /**
   * Set only after a named, registered clinician has actually reviewed the
   * page. Without it the page shows "Last updated" and makes no review claim.
   */
  clinicalReview?: { name: string; credentials: string; date: string; profileHref?: string };
};
