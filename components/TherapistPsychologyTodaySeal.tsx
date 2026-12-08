import { getPsychologyTodaySeal } from "@/lib/psychologyTodaySeal";

/**
 * A therapist's own official Psychology Today seal, linking to their own
 * Psychology Today profile. Renders nothing unless the profile is verified.
 */
export default async function TherapistPsychologyTodaySeal({
  name,
  profileId,
}: {
  name: string;
  profileId?: string;
}) {
  const seal = await getPsychologyTodaySeal(profileId);
  if (!seal) return null;

  return (
    <a
      href={seal.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 flex items-center justify-center gap-3 rounded-xl border border-hairline bg-[#FAFAF8] px-4 py-3 no-underline transition-colors hover:border-teal/30"
    >
      {/* The seal is a data: URI SVG from Psychology Today; next/image adds nothing here. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={seal.src}
        width={seal.width}
        height={seal.height}
        alt={`${name} is verified by Psychology Today (opens their Psychology Today profile in a new tab)`}
        className="h-10 w-auto"
      />
    </a>
  );
}
