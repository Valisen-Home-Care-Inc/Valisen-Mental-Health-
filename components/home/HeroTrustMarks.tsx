import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getTeamPsychologyTodaySeal } from "@/lib/psychologyTodaySeal";
import { getActiveTherapists } from "@/lib/therapists";

/**
 * Credibility row under the hero CTAs: the official Psychology Today seal
 * (only when every listed therapist's own profile is verified; Valisen has no
 * group listing) and direct billing.
 */
export default async function HeroTrustMarks() {
  const seal = await getTeamPsychologyTodaySeal(getActiveTherapists());

  return (
    <div
      className="hero-rise mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 lg:mt-7 lg:justify-start lg:gap-x-5"
      style={{ animationDelay: "0.35s" }}
    >
      {seal ? (
        <>
          <Link
            href="/therapists"
            className="grid shrink-0 justify-items-center gap-1 rounded-lg text-center no-underline transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            {/* The seal is a data: URI SVG from Psychology Today; next/image adds nothing here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={seal.src}
              width={seal.width}
              height={seal.height}
              alt="Verified by Psychology Today"
              className="h-10 w-auto lg:h-11"
            />
            <span className="w-0 min-w-full text-[10.5px] font-medium leading-[13px] text-ink-secondary">
              Every therapist verified
            </span>
          </Link>
          <span aria-hidden="true" className="h-9 w-px bg-black/10" />
        </>
      ) : null}

      <Link
        href="/insurance"
        className="group inline-flex min-h-11 items-center gap-2.5 rounded-2xl border border-teal/20 bg-white/70 py-1.5 pl-1.5 pr-4 text-left no-underline shadow-[0_6px_18px_rgba(24,63,61,0.07)] backdrop-blur transition-[border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-teal/45 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-teal text-white shadow-[0_3px_8px_rgba(24,63,61,0.25)] lg:h-9 lg:w-9">
          <ShieldCheck size={17} strokeWidth={2.1} aria-hidden="true" />
        </span>
        <span className="leading-tight">
          <span className="block text-[12.5px] font-semibold text-ink lg:text-[13px]">
            Direct billing available
          </span>
          <span className="mt-0.5 block text-[11px] text-ink-secondary lg:text-[11.5px]">
            Sun Life · eligible services
          </span>
        </span>
      </Link>
    </div>
  );
}
