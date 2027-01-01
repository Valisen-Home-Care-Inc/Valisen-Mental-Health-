import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";
import { siteProfile } from "@/components/site/team";
import type { ConsultationSourceDetail } from "@/lib/consultationCrm";
import { getConsultationRequestUrl } from "@/lib/intake";
import {
  THERAPY_SESSION_DURATION_MINUTES,
  getActiveTherapists,
  joinList,
  regulatoryCollege,
} from "@/lib/therapists";

/**
 * Current individual-session fee for every listed therapist, read straight
 * from lib/therapists.ts so it can't drift from profiles or the directory.
 */
export default function TherapistFeeTable({
  caption = `Valisen individual session fees, ${THERAPY_SESSION_DURATION_MINUTES} minutes, in Canadian dollars`,
  showCollege = false,
  showDetails = false,
  bookingSource,
}: {
  caption?: string;
  showCollege?: boolean;
  /** Includes who each therapist sees and languages spoken for side-by-side comparison. */
  showDetails?: boolean;
  /** Adds a free-call link to each row, labelled with this lead source. */
  bookingSource?: ConsultationSourceDetail;
}) {
  return (
    <div className="overflow-hidden rounded-[18px] border border-hairline bg-white">
      <table className="w-full border-collapse text-left text-[14px] leading-6">
        <caption className="px-4 pb-3 pt-4 text-left text-[13px] text-ink-secondary sm:px-6">
          {caption}
        </caption>
        <thead>
          <tr className="border-y border-hairline bg-[#FAFAF8] text-[12px] text-ink-secondary">
            <th scope="col" className="px-4 py-2.5 font-semibold sm:px-6">Therapist</th>
            <th scope="col" className="hidden px-4 py-2.5 font-semibold sm:table-cell">
              {showCollege ? "Designation and college" : "Designation"}
            </th>
            {showDetails ? (
              <>
                <th scope="col" className="hidden px-4 py-2.5 font-semibold md:table-cell">Sees</th>
                <th scope="col" className="hidden px-4 py-2.5 font-semibold lg:table-cell">Languages</th>
              </>
            ) : null}
            <th scope="col" className="px-4 py-2.5 text-right font-semibold sm:px-6">Fee</th>
          </tr>
        </thead>
        <tbody>
          {getActiveTherapists().map((therapist) => {
            const designation = showCollege
              ? `${therapist.credentialSummary}, ${regulatoryCollege(therapist)}`
              : therapist.credentialSummary;
            const profile = siteProfile(therapist);
            return (
              <tr key={therapist.slug} className="border-b border-hairline last:border-0">
                <th scope="row" className="px-4 py-3 font-normal sm:px-6">
                  <Link
                    href={therapist.profileUrl}
                    className="font-semibold text-teal-dark underline underline-offset-2 hover:text-teal"
                  >
                    {therapist.name}
                  </Link>
                  <span className="block text-[13px] text-ink-secondary sm:hidden">{designation}</span>
                  {showDetails ? (
                    <span className="block text-[13px] text-ink-secondary md:hidden">
                      {profile.sees} · {joinList(therapist.languages)}
                    </span>
                  ) : null}
                </th>
                <td className="hidden px-4 py-3 text-ink-secondary sm:table-cell">{designation}</td>
                {showDetails ? (
                  <>
                    <td className="hidden px-4 py-3 text-ink-secondary md:table-cell">{profile.sees}</td>
                    <td className="hidden px-4 py-3 text-ink-secondary lg:table-cell">{joinList(therapist.languages)}</td>
                  </>
                ) : null}
                <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-ink sm:px-6">
                  ${therapist.therapySessionPriceMaximum}
                  {bookingSource ? (
                    <TrackedLink
                      href={getConsultationRequestUrl(therapist.slug, bookingSource)}
                      event="consultation_request_clicked"
                      page="sitewide"
                      placement="comparison"
                      therapistId={therapist.slug}
                      ariaLabel={`Book free call with ${therapist.name}`}
                      className="block py-1.5 text-[13px] font-semibold text-teal-dark underline underline-offset-2 hover:text-teal"
                    >
                      Book free call
                    </TrackedLink>
                  ) : null}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
