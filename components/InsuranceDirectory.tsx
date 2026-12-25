import InsurerFinder from "@/components/InsurerFinder";
import { INSURERS, directBillingProviderNames, type Insurer } from "@/lib/insuranceProviders";

const byName = (a: Insurer, b: Insurer) => a.listName.localeCompare(b.listName, "en");
const pending = INSURERS.filter((insurer) => insurer.status === "pending");
const COMMON = pending.filter((insurer) => insurer.priority);
const MORE = pending.filter((insurer) => !insurer.priority && insurer.platformDesignations.length > 1).sort(byName);
const SOCIAL_WORK_ONLY = pending.filter((insurer) => insurer.platformDesignations.join() === "RSW");
const PSYCHOTHERAPY_ONLY = pending.filter((insurer) => insurer.platformDesignations.join() === "RP");
const RECEIPTS = INSURERS.filter((insurer) => insurer.status === "receipt" || insurer.status === "unsupported");

function names(insurers: readonly Insurer[]): string {
  const list = insurers.map((insurer) => insurer.displayName);
  return list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : (list[0] ?? "");
}

function NameList({ insurers }: { insurers: readonly Insurer[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 sm:gap-x-10 lg:grid-cols-3">
      {insurers.map((insurer) => (
        <li key={insurer.id} className="border-t border-black/[0.08] py-3 text-[14px] leading-6 text-ink sm:text-[15px]">
          {insurer.listName}
        </li>
      ))}
    </ul>
  );
}

/** Insurer lookup plus a server-rendered list. Insurers come from lib/insuranceProviders.ts. */
export default function InsuranceDirectory({ bookingHref }: { bookingHref: string }) {
  const active = directBillingProviderNames();
  return (
    <section id="find-your-insurer" className="scroll-mt-20 bg-white pt-16 md:pt-24" aria-labelledby="find-your-insurer-heading">
      <div className="container-v">
        <div className="max-w-[680px]">
          <h2 id="find-your-insurer-heading" className="font-serif text-[32px] font-medium leading-[1.1] tracking-[-0.8px] text-ink md:text-[42px]">
            Find your insurance provider
          </h2>
          <p className="mt-4 text-[15.5px] leading-7 text-ink-secondary">
            Choose your insurer to see how you can pay, which therapists to look at and what to do next.
          </p>
        </div>
        <div className="mt-8">
          <InsurerFinder bookingHref={bookingHref} />
        </div>

        {COMMON.length > 0 ? (
          <div className="mt-12">
            <h3 className="font-serif text-[24px] font-medium leading-tight text-ink">
              Insurers to ask us about
            </h3>
            <p className="mt-3 max-w-[680px] text-[15px] leading-7 text-ink-secondary">
              {active ? `Direct billing is confirmed with ${active}. ` : ""}The insurers below accept claims from
              Registered Psychotherapists and Registered Social Workers through TELUS Health eClaims. We&apos;re still
              confirming each one for our clinic, so please ask before you count on it.
            </p>
            <div className="mt-6"><NameList insurers={COMMON} /></div>
          </div>
        ) : null}

        <details className="group mt-6 rounded-card border border-hairline bg-canvas/50">
          <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 rounded-card px-6 py-4 text-[15.5px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
            See more plans and benefit administrators
            <span className="shrink-0 text-[20px] leading-none text-teal transition-transform duration-200 group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <div className="px-6 pb-6">
            {MORE.length > 0 ? (
              <>
                <p className="mb-4 max-w-[680px] text-[14.5px] leading-6 text-ink-secondary">
                  These also accept claims from both professions through TELUS Health eClaims. We haven&apos;t confirmed
                  them for our clinic yet.
                </p>
                <NameList insurers={MORE} />
              </>
            ) : null}
            <ul className="mt-5 max-w-[680px] space-y-2 border-t border-black/[0.08] pt-5 text-[14.5px] leading-6 text-ink-secondary">
              {SOCIAL_WORK_ONLY.length > 0 ? <li>{names(SOCIAL_WORK_ONLY)}: TELUS accepts claims from social workers only.</li> : null}
              {PSYCHOTHERAPY_ONLY.length > 0 ? <li>{names(PSYCHOTHERAPY_ONLY)}: TELUS accepts claims from psychotherapists only.</li> : null}
              {RECEIPTS.length > 0 ? <li>{names(RECEIPTS)}: we don&apos;t bill these directly. You can claim with our receipt.</li> : null}
            </ul>
          </div>
        </details>
        <p className="mt-4 text-[13px] leading-6 text-ink-secondary">
          Valisen isn&apos;t affiliated with or endorsed by these companies. Being listed here doesn&apos;t mean your plan covers therapy.
        </p>
      </div>
    </section>
  );
}
