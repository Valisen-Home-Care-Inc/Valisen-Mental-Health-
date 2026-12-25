import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import TrackedLink from "@/components/TrackedLink";
import { getConsultationRequestUrl } from "@/lib/intake";
import { formatTherapySession, type Therapist } from "@/lib/therapists";

/** Wording a page can replace, e.g. to show the cards in French. */
export type FeaturedTherapistCopy = {
  languages: string;
  sees: string;
  focus: string;
  session: string;
  book: string;
  profile: string;
  accepting: string;
};

const ENGLISH_COPY: FeaturedTherapistCopy = {
  languages: "Languages",
  sees: "Sees",
  focus: "Focus",
  session: "Session",
  book: "Book Free Consultation",
  profile: "View profile",
  accepting: "Accepting new clients",
};

/** Per-therapist values a page can replace with its own wording. */
export type TherapistDisplay = {
  credentials: string;
  languages: string;
  sees: string;
  focus: string;
  session: string;
  note?: string;
};

function defaultDisplay(therapist: Therapist): TherapistDisplay {
  return {
    credentials: therapist.credentials,
    languages: therapist.languages.join(", "),
    sees: therapist.populationsServed.join(", "),
    focus: therapist.specialties.slice(0, 4).join(", "),
    session: formatTherapySession(therapist),
  };
}

/**
 * Compact therapist cards for service, language and insurance pages. Every
 * fact comes from lib/therapists.ts; pages only choose who to show and why.
 */
export default function FeaturedTherapists({
  therapists,
  copy = ENGLISH_COPY,
  display,
  forCouples = false,
}: {
  therapists: Therapist[];
  copy?: FeaturedTherapistCopy;
  display?: (therapist: Therapist) => Partial<TherapistDisplay>;
  /** Opens the request form with couples therapy already chosen. */
  forCouples?: boolean;
}) {
  return (
    <ul className={`grid gap-5 ${therapists.length > 1 ? "lg:grid-cols-2" : "max-w-[720px]"}`}>
      {therapists.map((therapist) => {
        const shown = { ...defaultDisplay(therapist), ...display?.(therapist) };
        return (
          <li
            key={therapist.slug}
            className="flex flex-col rounded-[22px] border border-black/[0.08] bg-white p-5 shadow-[0_14px_34px_rgba(16,57,58,0.06)] sm:p-6"
          >
            <div className="flex items-center gap-4">
              <div className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-2xl bg-teal-xlight">
                {therapist.photo ? (
                  <Image
                    src={therapist.photo}
                    alt={`${therapist.name}, ${shown.credentials}`}
                    fill
                    sizes="84px"
                    className="object-cover object-top"
                  />
                ) : null}
              </div>
              <div className="min-w-0">
                <h3 className="font-serif text-[23px] font-medium leading-tight text-ink">
                  {therapist.name}
                </h3>
                <p className="mt-1 text-[13px] leading-5 text-teal-dark">{shown.credentials}</p>
                {therapist.acceptingNewClients ? (
                  <p className="mt-1 flex items-center gap-2 text-[12px] font-semibold text-ink-secondary">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                    {copy.accepting}
                  </p>
                ) : null}
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-hairline pt-4 text-[13.5px] leading-6">
              <Fact label={copy.languages} value={shown.languages} />
              <Fact label={copy.sees} value={shown.sees} />
              <Fact label={copy.focus} value={shown.focus} />
              <Fact label={copy.session} value={shown.session} />
            </dl>
            {shown.note ? (
              <p className="mt-4 text-[14px] leading-6 text-ink-secondary">{shown.note}</p>
            ) : null}

            <div className="mt-auto flex flex-col gap-2.5 pt-5 sm:flex-row">
              <TrackedLink
                href={`${getConsultationRequestUrl(therapist.slug, "therapist_card")}${forCouples ? "&service=couples" : ""}`}
                event="consultation_request_clicked"
                page="sitewide"
                placement="therapist_card"
                className="btn-primary min-h-12 flex-1 justify-center px-4 text-center text-[13.5px]"
              >
                {copy.book}
                <span className="sr-only">, {therapist.name}</span>
              </TrackedLink>
              <Link
                href={therapist.profileUrl}
                className="btn-outline min-h-12 flex-1 justify-center px-4 text-center text-[13.5px]"
              >
                {copy.profile}
                <span className="sr-only">, {therapist.name}</span>
                <ArrowRight size={14} className="ml-2 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[92px_1fr] gap-3">
      <dt className="text-ink-secondary">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
