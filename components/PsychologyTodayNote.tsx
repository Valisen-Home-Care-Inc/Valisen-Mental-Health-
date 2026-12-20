import { BadgeCheck } from "lucide-react";
import { getPsychologyTodayVerified, type Therapist } from "@/lib/therapists";

/**
 * Says which therapists are verified by Psychology Today and links to each
 * listing. Renders nothing until a listing is added in lib/therapists.ts.
 */
export default function PsychologyTodayNote({
  therapist,
  className = "",
}: {
  /** Limit the note to one therapist, for their profile. */
  therapist?: Therapist;
  className?: string;
}) {
  const verified = therapist
    ? [therapist].filter((person) => person.psychologyTodayUrl)
    : getPsychologyTodayVerified();
  if (verified.length === 0) return null;
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-ink ${className}`}>
      <BadgeCheck size={18} className="shrink-0 text-teal" aria-hidden="true" />
      <span className="font-semibold">Verified by Psychology Today</span>
      {verified.map((person) => (
        <a
          key={person.slug}
          href={person.psychologyTodayUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-teal-dark underline underline-offset-2 hover:text-teal"
        >
          {therapist ? "See the listing" : person.name}
        </a>
      ))}
    </p>
  );
}
