"use client";

import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Scale,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import TrackedLink from "@/components/TrackedLink";
import { trackFunnelEvent } from "@/lib/analytics";
import { getConsultationRequestUrl } from "@/lib/intake";
import {
  FINDER_CONCERNS,
  therapistMatchesConcern,
  type FinderConcernId,
} from "@/lib/therapistFinder";
import {
  formatConsultation,
  formatTherapySession,
  getActiveTherapists,
  type Therapist,
} from "@/lib/therapists";
import { getDirectoryMobileAction } from "@/lib/mobileTherapistAction";

const activeTherapists = getActiveTherapists();

export default function TherapistDirectoryExperience() {
  const [concern, setConcern] = useState<FinderConcernId>("unsure");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [activeCardSlug, setActiveCardSlug] = useState<string | null>(null);

  const orderedTherapists = useMemo(() => {
    const matching = activeTherapists.filter((therapist) =>
      therapistMatchesConcern(therapist, concern),
    );
    const others = activeTherapists.filter(
      (therapist) => !therapistMatchesConcern(therapist, concern),
    );
    return [...matching, ...others];
  }, [concern]);

  const matchingCount = activeTherapists.filter((therapist) =>
    therapistMatchesConcern(therapist, concern),
  ).length;

  const comparison = compareSlugs.flatMap((slug) => {
    const therapist = activeTherapists.find((item) => item.slug === slug);
    return therapist ? [therapist] : [];
  });

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-directory-card]"),
    );
    const viewed = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slug = (entry.target as HTMLElement).dataset.directoryCard;
          if (!slug || !entry.isIntersecting) continue;
          setActiveCardSlug(slug);
          if (!viewed.has(slug)) {
            viewed.add(slug);
            trackFunnelEvent("therapist_card_viewed", {
              page: "therapist_directory",
            });
          }
        }
      },
      { threshold: 0.65 },
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  function chooseConcern(id: FinderConcernId) {
    setConcern(id);
    setComparisonOpen(false);
    trackFunnelEvent("concern_selector_used", {
      page: "therapist_directory",
    });
    requestAnimationFrame(() => {
      document
        .getElementById("therapist-directory")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function toggleCompare(slug: string) {
    setCompareSlugs((current) => {
      if (current.includes(slug)) {
        return current.filter((item) => item !== slug);
      }
      if (current.length >= 3) return current;
      if (current.length === 0) {
        trackFunnelEvent("therapist_compare_started", {
          page: "therapist_directory",
        });
      }
      return [...current, slug];
    });
  }

  function openComparison() {
    setComparisonOpen(true);
    trackFunnelEvent("therapist_compare_completed", {
      page: "therapist_directory",
    });
    requestAnimationFrame(() =>
      document
        .getElementById("comparison-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  const activeCard = activeTherapists.find(
    (therapist) => therapist.slug === activeCardSlug,
  );
  const mobileAction = getDirectoryMobileAction(activeCard);

  return (
    <>
      <section
        id="concern-selector"
        className="border-y border-hairline bg-white py-16 md:py-20"
        aria-labelledby="concern-heading"
      >
        <div className="container-v">
          <div className="max-w-[700px]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
              Start with what’s on your mind
            </span>
            <h2
              id="concern-heading"
              className="mt-3 font-serif text-[34px] font-medium leading-tight text-ink md:text-[44px]"
            >
              Reorder the team around your needs.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-ink-secondary">
              This simply brings relevant experience forward. It does not
              diagnose you, hide other therapists, or claim clinical certainty.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FINDER_CONCERNS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={concern === option.id}
                onClick={() => chooseConcern(option.id)}
                className={`flex min-h-[58px] items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 text-left text-sm font-semibold transition ${
                  concern === option.id
                    ? "border-teal bg-teal text-white shadow-md"
                    : "border-hairline bg-canvas text-ink hover:border-teal/40"
                }`}
              >
                {option.label}
                {concern === option.id ? (
                  <Check size={16} className="shrink-0" aria-hidden="true" />
                ) : null}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section
        id="therapist-directory"
        className="scroll-mt-24 bg-canvas py-20 md:py-28"
        aria-labelledby="directory-heading"
      >
        <div className="container-v">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-[680px]">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
                Compare the full team
              </span>
              <h2
                id="directory-heading"
                className="mt-3 font-serif text-[34px] font-medium leading-tight text-ink md:text-[46px]"
              >
                Price, availability, and fit—before a profile click.
              </h2>
              <p className="mt-4 text-[14px] leading-7 text-ink-secondary">
                {concern === "unsure"
                  ? "All current therapists are shown."
                  : `${matchingCount} therapist${matchingCount === 1 ? "" : "s"} with relevant listed experience appear first. The rest of the team remains available below.`}
              </p>
            </div>
            {compareSlugs.length > 0 ? (
              <button
                type="button"
                disabled={compareSlugs.length < 2}
                onClick={openComparison}
                className="btn-primary min-h-12 shrink-0 justify-center disabled:opacity-50"
              >
                <Scale size={16} className="mr-2" aria-hidden="true" />
                Compare {compareSlugs.length} selected
              </button>
            ) : null}
          </div>

          <div className="mt-10 grid gap-6 xl:grid-cols-2">
            {orderedTherapists.map((therapist, index) => {
              const relevant = therapistMatchesConcern(therapist, concern);
              const firstNonMatch =
                concern !== "unsure" &&
                !relevant &&
                (index === 0 ||
                  therapistMatchesConcern(orderedTherapists[index - 1], concern));
              return (
                <div key={therapist.slug}>
                  {firstNonMatch ? (
                    <p className="mb-4 mt-4 border-t border-hairline pt-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-hint md:col-span-2">
                      Other therapists you can still consider
                    </p>
                  ) : null}
                  <DirectoryCard
                    therapist={therapist}
                    relevant={relevant}
                    compareSelected={compareSlugs.includes(therapist.slug)}
                    compareDisabled={
                      compareSlugs.length >= 3 &&
                      !compareSlugs.includes(therapist.slug)
                    }
                    onToggleCompare={() => toggleCompare(therapist.slug)}
                  />
                </div>
              );
            })}
          </div>

          {compareSlugs.length > 0 ? (
            <div className="sticky bottom-4 z-30 mx-auto mt-8 flex max-w-[620px] items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white/95 p-3 shadow-2xl backdrop-blur md:bottom-6">
              <p className="pl-2 text-[13px] text-ink-secondary">
                {compareSlugs.length}/3 selected
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompareSlugs([]);
                    setComparisonOpen(false);
                  }}
                  className="min-h-11 px-3 text-sm font-semibold text-ink-secondary"
                >
                  Clear
                </button>
                <button
                  type="button"
                  disabled={compareSlugs.length < 2}
                  onClick={openComparison}
                  className="btn-primary min-h-11 px-5 py-2.5 disabled:opacity-50"
                >
                  Compare
                </button>
              </div>
            </div>
          ) : null}

          {comparisonOpen && comparison.length >= 2 ? (
            <ComparisonResults
              therapists={comparison}
              onRemove={(slug) => toggleCompare(slug)}
            />
          ) : null}
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.12)] backdrop-blur-md md:hidden">
        {mobileAction.kind === "booking" ? (
          <TrackedLink
            href={mobileAction.href}
            event="consultation_request_clicked"
            page="therapist_directory"
            placement="mobile_sticky"
            className="btn-primary min-h-12 w-full justify-center"
          >
            {mobileAction.label}
            <ArrowRight size={14} className="ml-2" aria-hidden="true" />
          </TrackedLink>
        ) : (
          <a
            href={mobileAction.href}
            className="btn-primary min-h-12 w-full justify-center"
            onClick={() =>
              trackFunnelEvent("therapist_finder_started", {
                page: "therapist_directory",
                ctaPlacement: "mobile_sticky",
                finderUsed: true,
                funnelStep: 1,
              })
            }
          >
            {mobileAction.label}
            <ArrowRight size={16} className="ml-2" aria-hidden="true" />
          </a>
        )}
      </div>
    </>
  );
}

export function TherapistPreviewGrid({
  page = "homepage",
}: {
  page?: "homepage" | "therapist_directory";
}) {
  return (
    <>
      <div
        className="mb-4 flex items-center justify-between rounded-full border border-teal/15 bg-white/75 px-4 py-2.5 text-[11px] font-semibold text-teal-dark shadow-sm md:hidden"
        aria-hidden="true"
      >
        <span>Swipe to meet the team</span>
        <span className="therapist-swipe-cue flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-teal/25" />
          <span className="h-1.5 w-1.5 rounded-full bg-teal/45" />
          <ArrowRight size={17} />
        </span>
      </div>
      <div className="flex w-full snap-x snap-mandatory gap-6 overflow-x-auto overscroll-x-contain pb-4 md:grid md:grid-cols-1 md:overflow-visible md:pb-0 xl:grid-cols-2">
        {activeTherapists.map((therapist) => (
          <DirectoryCard
            key={therapist.slug}
            therapist={therapist}
            relevant
            page={page}
          />
        ))}
      </div>
    </>
  );
}

function DirectoryCard({
  therapist,
  relevant,
  compareSelected = false,
  compareDisabled = false,
  onToggleCompare,
  page = "therapist_directory",
}: {
  therapist: Therapist;
  relevant: boolean;
  compareSelected?: boolean;
  compareDisabled?: boolean;
  onToggleCompare?: () => void;
  page?: "homepage" | "therapist_directory";
}) {
  return (
    <article
      data-directory-card={
        page === "therapist_directory" ? therapist.slug : undefined
      }
      className={`relative h-full overflow-hidden rounded-[22px] border bg-white shadow-[0_1px_2px_rgba(16,57,58,0.04),0_14px_34px_rgba(16,57,58,0.06)] transition-shadow duration-300 hover:shadow-[0_1px_2px_rgba(16,57,58,0.05),0_20px_44px_rgba(16,57,58,0.10)] ${
        page === "homepage"
          ? "w-full shrink-0 snap-start md:w-auto"
          : ""
      } ${relevant ? "border-black/[0.08]" : "border-hairline opacity-80"}`}
    >
      <div className="grid h-full sm:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[230px_minmax(0,1fr)]">
        <div className="flex flex-col bg-[#EDF1EE] p-3 sm:justify-center">
          {/* Same frame ratio and top anchoring as before: no extra zoom or crop. */}
          <div className="relative mx-auto aspect-[41/50] w-[min(64vw,220px)] overflow-hidden rounded-[16px] bg-[#DCE5E0] sm:w-full">
            {therapist.photo ? (
              <Image
                src={therapist.photo}
                alt={`${therapist.name}, ${therapist.credentialSummary}`}
                fill
                className="object-cover object-top"
                style={therapist.photoPosition ? { objectPosition: therapist.photoPosition } : undefined}
                sizes="(max-width: 639px) 220px, 230px"
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center font-serif text-[34px] text-teal-dark" aria-hidden="true">
                {therapist.initials}
              </span>
            )}
          </div>
          <p className="mt-3 flex items-center justify-center gap-2 px-1 text-[12px] font-semibold text-teal-dark sm:justify-start">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${therapist.acceptingNewClients ? "bg-emerald-500" : "bg-ink-hint"}`}
              aria-hidden="true"
            />
            {therapist.availability}
          </p>
        </div>

        <div className="flex h-full min-w-0 flex-col p-5 md:p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal">
            {therapist.credentials}
          </p>
          <h3 className="mt-1.5 font-serif text-[26px] font-medium leading-tight text-ink md:text-[28px]">
            {therapist.name}
          </h3>
          <p className="mt-1.5 text-[13px] leading-6 text-ink-secondary">
            {therapist.populationsServed.join(" · ")}
          </p>
          <p className="mt-4 text-[13.5px] leading-6 text-ink">
            <span className="mr-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-hint">Focus</span>
            {therapist.specialties.slice(0, 5).join(" · ")}
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3.5 border-y border-hairline py-4 text-[12px]">
            <CardFact label="Languages" value={therapist.languages.join(" · ")} />
            <CardFact
              label="Format"
              value={`${therapist.formats.join(" · ")} · ${therapist.jurisdictions.join(" · ")}`}
            />
            <CardFact
              label="Therapy session"
              value={formatTherapySession(therapist)}
            />
            <CardFact
              label="First step"
              value={`${formatConsultation(therapist)} · phone`}
            />
          </dl>

          {onToggleCompare ? (
            <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 text-[12.5px] font-semibold text-ink-secondary md:mt-4">
              <input
                type="checkbox"
                checked={compareSelected}
                disabled={compareDisabled}
                onChange={onToggleCompare}
                className="h-5 w-5 accent-teal"
              />
              {compareDisabled
                ? "Remove a therapist to compare this one"
                : "Add to comparison"}
            </label>
          ) : null}

          <div className={`mt-5 grid gap-2.5 sm:grid-cols-2 lg:mt-auto lg:pt-5 ${page === "homepage" ? "xl:grid-cols-1" : ""}`}>
            {therapist.acceptingNewClients ? (
              <TrackedLink
                href={getConsultationRequestUrl(therapist.slug, "therapist_card")}
                event="consultation_request_clicked"
                page={page}
                placement="therapist_card"
                className="btn-primary min-h-12 justify-center px-4 text-[13.5px]"
              >
                <CalendarDays size={15} className="mr-2" aria-hidden="true" />
                Book Free Consultation
              </TrackedLink>
            ) : (
              <span className="inline-flex min-h-12 items-center justify-center rounded-full bg-black/5 px-4 text-[13px] font-semibold text-ink-secondary">
                Not currently accepting
              </span>
            )}
            <TrackedLink
              href={therapist.profileUrl}
              event="therapist_profile_clicked"
              page={page}
              placement="therapist_card"
              className="btn-outline min-h-12 justify-center px-4 text-[13.5px]"
            >
              View Full Profile
              <span className="sr-only"> for {therapist.name}</span>
            </TrackedLink>
          </div>
        </div>
      </div>
    </article>
  );
}

function CardFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-ink-hint">{label}</dt>
      <dd className="mt-0.5 font-semibold leading-5 text-ink">{value}</dd>
    </div>
  );
}

function ComparisonResults({
  therapists,
  onRemove,
}: {
  therapists: Therapist[];
  onRemove: (slug: string) => void;
}) {
  return (
    <section
      id="comparison-results"
      className="mt-14 scroll-mt-24 rounded-[28px] bg-[#123F40] p-5 text-white md:p-8"
      aria-labelledby="comparison-heading"
    >
      <div className="max-w-[620px]">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-light">
          Side-by-side essentials
        </span>
        <h3
          id="comparison-heading"
          className="mt-2 font-serif text-[30px] font-medium"
        >
          Compare without opening four biographies.
        </h3>
      </div>
      <div
        className={`mt-7 grid gap-4 ${
          therapists.length === 3 ? "lg:grid-cols-3" : "md:grid-cols-2"
        }`}
      >
        {therapists.map((therapist) => (
          <article
            key={therapist.slug}
            className="relative rounded-2xl bg-white p-5 text-ink"
          >
            <button
              type="button"
              onClick={() => onRemove(therapist.slug)}
              aria-label={`Remove ${therapist.name} from comparison`}
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-ink-hint hover:bg-black/5"
            >
              <X size={17} aria-hidden="true" />
            </button>
            <p className="pr-10 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal">
              {therapist.credentials}
            </p>
            <h4 className="mt-2 font-serif text-[25px] font-medium">
              {therapist.name}
            </h4>
            <dl className="mt-5 space-y-4 text-[12.5px]">
              <CompareFact
                label="Areas of practice"
                value={therapist.specialties.slice(0, 5).join(", ")}
              />
              <CompareFact
                label="Populations"
                value={therapist.populationsServed.join(", ")}
              />
              <CompareFact
                label="Languages"
                value={therapist.languages.join(", ")}
              />
              <CompareFact
                label="Approach"
                value={therapist.approachStyles.join(" · ")}
              />
              <CompareFact
                label="Format & jurisdiction"
                value={`${therapist.formats.join(", ")} · ${therapist.jurisdictions.join(", ")}`}
              />
              <CompareFact
                label="Paid session"
                value={formatTherapySession(therapist)}
              />
              <CompareFact
                label="Free consultation"
                value={`${therapist.consultationDurationMinutes} minutes · ${therapist.availability}`}
              />
            </dl>
            <TrackedLink
              href={getConsultationRequestUrl(therapist.slug, "comparison")}
              event="consultation_request_clicked"
              page="therapist_directory"
              placement="comparison"
              className="btn-primary mt-6 min-h-12 w-full justify-center px-4 text-[13px]"
            >
              Book Free Consultation
              <ArrowRight size={13} className="ml-2" aria-hidden="true" />
            </TrackedLink>
            <TrackedLink
              href={therapist.profileUrl}
              event="therapist_profile_clicked"
              page="therapist_directory"
              placement="comparison"
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-[12.5px] font-semibold text-teal"
            >
              View profile
              <ArrowRight size={14} className="ml-1.5" aria-hidden="true" />
            </TrackedLink>
          </article>
        ))}
      </div>
    </section>
  );
}

function CompareFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-hairline pb-3 last:border-0 last:pb-0">
      <dt className="text-ink-hint">{label}</dt>
      <dd className="mt-1 font-semibold leading-5 text-ink">{value}</dd>
    </div>
  );
}
