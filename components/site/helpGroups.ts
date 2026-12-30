import { topicFor } from "@/components/site/topics";
import { getLiveCouplesPages } from "@/lib/couplesPages";
import { getLiveLanguagePages } from "@/lib/languagePages";
import { getLiveSpecialties } from "@/lib/specialties";

export type HelpLink = { href: string; label: string };
export type HelpGroup = { key: string; title: string; line: string; photo?: string; links: HelpLink[]; more: HelpLink[] };

/** Links shown before "Show more", so no section turns into a wall of buttons. */
const SHOWN = 8;

/** Photos for the sections, in public/help. Leave one out and the section uses the site's colour. */
const PHOTOS: Partial<Record<string, string>> = {};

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
    title: "Culture, faith and language",
    line: "Someone who gets where you're coming from.",
    topics: ["muslim-therapy-ontario", "immigrant-therapy-ontario", "lgbtq-therapy-ontario"],
  },
];

/** Pages that are offline are left out, and any new topic page shows up under the first group. */
export function helpGroups(): HelpGroup[] {
  const live = new Set<string>(getLiveSpecialties().map((page) => page.slug));
  const placed = new Set(GROUPS.flatMap((group) => group.topics));
  const unplaced = [...live].filter((slug) => !placed.has(slug));
  return GROUPS.map((group, index) => {
    const links = [
      ...[...group.topics, ...(index === 0 ? unplaced : [])].filter((slug) => live.has(slug)).map((slug) => ({ href: `/${slug}`, label: topicFor(slug)?.name ?? slug })),
      ...(group.key === "partner" ? getLiveCouplesPages().map((page) => ({ href: `/${page.slug}`, label: page.linkText })) : []),
      ...(group.key === "you" ? getLiveLanguagePages().map((page) => ({ href: page.path, label: page.label })) : []),
    ];
    return { key: group.key, title: group.title, line: group.line, photo: PHOTOS[group.key], links: links.slice(0, SHOWN), more: links.slice(SHOWN) };
  });
}
