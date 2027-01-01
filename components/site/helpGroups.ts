import { topicFor } from "@/components/site/topics";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { getIndexableSpecialties, getSpecialty, type SpecialtySlug } from "@/lib/specialties";

export type HelpLink = { href: string; label: string; menuLabel?: string };
export type HelpPhoto = { src: string; position: string };
export type HelpGroup = { key: string; title: string; line: string; photo?: HelpPhoto; links: HelpLink[]; more: HelpLink[] };

/** Links shown before "Show more", so no section turns into a wall of buttons. */
const SHOWN = 8;

/** Section photos self-hosted under public/help with existing crops. */
const PHOTOS: Partial<Record<string, HelpPhoto>> = {
  feel: { src: "/help/feel.jpg", position: "50% 25%" },
  partner: { src: "/help/partner.jpg", position: "50% 42%" },
  young: { src: "/help/young.jpg", position: "50% 78%" },
  you: { src: "/help/you.jpg", position: "50% 40%" },
};

/** Every page about a problem, a person or a language, grouped the way a visitor would look for it. */
const GROUPS: Array<{ key: string; title: string; line: string; topics: string[] }> = [
  {
    key: "feel",
    title: "How you feel",
    line: "Something's off, and you want help with it.",
    topics: [
      "anxiety-therapy-ottawa", "depression-therapy-ottawa", "stress-therapy-ottawa", "trauma-therapy-ottawa", "grief-counselling-ottawa",
      "adhd-therapy-ottawa", "ocd-therapy-ontario", "panic-attack-therapy-ontario", "social-anxiety-therapy-ontario", "anger-therapy-ontario",
      "addiction-counselling-ontario", "self-esteem-therapy-ottawa", "perfectionism-therapy-ontario", "life-transitions-therapy-ottawa",
    ],
  },
  { key: "partner", title: "You and your partner", line: "Come together, or on your own.", topics: ["relationship-counselling-ottawa"] },
  { key: "young", title: "Kids and teens", line: "From age 6. You can call us first.", topics: ["child-therapy-ottawa", "teen-therapy-ottawa"] },
  {
    key: "you",
    title: "Therapy in your language",
    line: "Someone who gets where you're coming from.",
    topics: ["muslim-therapy-ontario", "immigrant-therapy-ontario"],
  },
];

function serviceMenuLabel(slug: string): string {
  const name = getSpecialty(slug as SpecialtySlug)?.name;
  return name ? name.replace(/ in Ottawa$| in Ontario$/, "") : (topicFor(slug)?.name ?? slug);
}

/** Pages that are offline or deferred are left out, and any new topic page shows up under the first group. */
export function helpGroups(): HelpGroup[] {
  const live = new Set<string>(getIndexableSpecialties().map((page) => page.slug));
  const placed = new Set(GROUPS.flatMap((group) => group.topics));
  const unplaced = [...live].filter((slug) => !placed.has(slug));
  return GROUPS.map((group, index) => {
    const links: HelpLink[] = [
      ...[...group.topics, ...(index === 0 ? unplaced : [])].filter((slug) => live.has(slug)).map((slug) => ({
        href: `/${slug}`,
        label: topicFor(slug)?.name ?? slug,
        menuLabel: serviceMenuLabel(slug),
      })),
      ...(group.key === "partner" ? getLiveCouplesPages().map((page) => ({ href: `/${page.slug}`, label: page.linkText })) : []),
      ...(group.key === "you" ? getLiveLanguagePages().map((page) => ({ href: page.path, label: page.label })) : []),
    ];
    return { key: group.key, title: group.title, line: group.line, photo: PHOTOS[group.key], links: links.slice(0, SHOWN), more: links.slice(SHOWN) };
  });
}

/** What people often deal with at the same time, so nobody has to pick just one page. */
const TOGETHER: Partial<Record<string, string[]>> = {
  "anxiety-therapy-ottawa": ["depression-therapy-ottawa", "stress-therapy-ottawa", "panic-attack-therapy-ontario"],
  "depression-therapy-ottawa": ["anxiety-therapy-ottawa", "stress-therapy-ottawa", "self-esteem-therapy-ottawa"],
  "stress-therapy-ottawa": ["anxiety-therapy-ottawa", "depression-therapy-ottawa", "perfectionism-therapy-ontario"],
  "trauma-therapy-ottawa": ["anxiety-therapy-ottawa", "depression-therapy-ottawa", "grief-counselling-ottawa"],
  "grief-counselling-ottawa": ["depression-therapy-ottawa", "life-transitions-therapy-ottawa", "anxiety-therapy-ottawa"],
  "adhd-therapy-ottawa": ["anxiety-therapy-ottawa", "self-esteem-therapy-ottawa", "stress-therapy-ottawa"],
  "ocd-therapy-ontario": ["anxiety-therapy-ottawa", "perfectionism-therapy-ontario", "depression-therapy-ottawa"],
  "panic-attack-therapy-ontario": ["anxiety-therapy-ottawa", "stress-therapy-ottawa", "social-anxiety-therapy-ontario"],
  "social-anxiety-therapy-ontario": ["anxiety-therapy-ottawa", "self-esteem-therapy-ottawa", "depression-therapy-ottawa"],
  "anger-therapy-ontario": ["stress-therapy-ottawa", "relationship-counselling-ottawa", "anxiety-therapy-ottawa"],
  "addiction-counselling-ontario": ["depression-therapy-ottawa", "anxiety-therapy-ottawa", "stress-therapy-ottawa"],
  "self-esteem-therapy-ottawa": ["perfectionism-therapy-ontario", "anxiety-therapy-ottawa", "depression-therapy-ottawa"],
  "perfectionism-therapy-ontario": ["anxiety-therapy-ottawa", "stress-therapy-ottawa", "self-esteem-therapy-ottawa"],
  "life-transitions-therapy-ottawa": ["stress-therapy-ottawa", "grief-counselling-ottawa", "anxiety-therapy-ottawa"],
  "relationship-counselling-ottawa": ["stress-therapy-ottawa", "anxiety-therapy-ottawa", "anger-therapy-ontario"],
  "child-therapy-ottawa": ["teen-therapy-ottawa", "adhd-therapy-ottawa", "anger-therapy-ontario"],
  "teen-therapy-ottawa": ["child-therapy-ottawa", "adhd-therapy-ottawa", "self-esteem-therapy-ottawa"],
  "immigrant-therapy-ontario": ["life-transitions-therapy-ottawa", "depression-therapy-ottawa", "muslim-therapy-ontario"],
  "muslim-therapy-ontario": ["immigrant-therapy-ontario", "anxiety-therapy-ottawa", "relationship-counselling-ottawa"],
};

export function goesWith(slug: string): HelpLink[] {
  const live = new Set<string>(getIndexableSpecialties().map((page) => page.slug));
  return (TOGETHER[slug] ?? []).filter((item) => live.has(item)).map((item) => ({ href: `/${item}`, label: topicFor(item)?.name ?? item }));
}
