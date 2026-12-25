import {
  CURRENT_THERAPIST_SESSION_PRICE,
  MERYEM_IBRAHIM_SESSION_PRICE,
  THERAPY_SESSION_DURATION_MINUTES,
} from "@/lib/therapists";

/**
 * Sources checked December 20, 2026:
 * - Training: CRPO (master's-level program), OCSWSSW (BSW or MSW), College of
 *   Psychologists and Behaviour Analysts of Ontario (doctoral degree).
 * - Psychologist fees: Ontario Psychological Association 2024 fee survey,
 *   Eastern Ontario, psychological treatment (median $240, range $150–$350).
 * - RP and RSW range: a small sample of public Ottawa listings. Re-check
 *   before relying on it for anything beyond a rough guide.
 */
const PROVIDERS = [
  {
    title: "Registered Psychotherapist (RP)",
    training: "Master’s-level training in psychotherapy",
    college: "College of Registered Psychotherapists of Ontario (CRPO)",
    fee: "About $150 to $200",
    atValisen: true,
  },
  {
    title: "Registered Social Worker (RSW)",
    training: "Bachelor’s or master’s degree in social work",
    college: "Ontario College of Social Workers and Social Service Workers (OCSWSSW)",
    fee: "About $150 to $200",
    atValisen: true,
  },
  {
    title: "Psychologist",
    training: "Usually a doctorate in psychology. Can also assess and diagnose.",
    college: "College of Psychologists and Behaviour Analysts of Ontario (CPBAO)",
    fee: "About $240, ranging from $150 to $350",
    atValisen: false,
  },
] as const;

export function ProviderComparison() {
  return (
    <div className="mt-6">
      <ul className="grid gap-4 md:grid-cols-3">
        {PROVIDERS.map((provider) => (
          <li key={provider.title} className="flex flex-col rounded-[18px] border border-hairline bg-white p-5">
            <h3 className="font-serif text-[19px] font-medium leading-snug text-ink">{provider.title}</h3>
            <dl className="mt-4 space-y-3 text-[14px] leading-6">
              <div>
                <dt className="text-[12px] font-semibold text-ink-secondary">Training</dt>
                <dd className="text-ink">{provider.training}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold text-ink-secondary">Regulated by</dt>
                <dd className="text-ink">{provider.college}</dd>
              </div>
              <div>
                <dt className="text-[12px] font-semibold text-ink-secondary">Typical fee per session</dt>
                <dd className="font-semibold text-ink">{provider.fee}</dd>
              </div>
            </dl>
            <p className="mt-auto pt-4 text-[13px] text-teal-dark">
              {provider.atValisen ? "On Valisen’s team" : "Not on Valisen’s team"}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[13px] leading-6 text-ink-secondary">
        Psychologist figures are the median and range for Eastern Ontario in the Ontario Psychological
        Association&apos;s 2024 fee survey. Psychotherapist and social worker figures are a rough guide based on
        public Ottawa listings in December 2026.
      </p>
    </div>
  );
}

const ANNUAL_MAXIMUMS = [500, 1000, 2000] as const;
const FEES = [MERYEM_IBRAHIM_SESSION_PRICE, CURRENT_THERAPIST_SESSION_PRICE] as const;

export function BenefitsExamples() {
  return (
    <div className="mt-6 overflow-hidden rounded-[18px] border border-hairline bg-white">
      <table className="w-full border-collapse text-left text-[14px] leading-6">
        <caption className="px-4 pb-3 pt-4 text-left text-[13px] text-ink-secondary sm:px-6">
          How many full {THERAPY_SESSION_DURATION_MINUTES}-minute sessions a yearly maximum pays for, if your plan
          covers 100% of the fee
        </caption>
        <thead>
          <tr className="border-y border-hairline bg-[#F6FAF9] text-[12px] text-ink-secondary">
            <th scope="col" className="px-4 py-2.5 font-semibold sm:px-6">Yearly maximum</th>
            {FEES.map((fee) => (
              <th key={fee} scope="col" className="px-4 py-2.5 text-right font-semibold sm:px-6">
                At ${fee}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ANNUAL_MAXIMUMS.map((maximum) => (
            <tr key={maximum} className="border-b border-hairline last:border-0">
              <th scope="row" className="px-4 py-3 font-semibold text-ink sm:px-6">
                ${maximum.toLocaleString("en-CA")}
              </th>
              {FEES.map((fee) => (
                <td key={fee} className="px-4 py-3 text-right text-ink sm:px-6">
                  {Math.floor(maximum / fee)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-hairline px-4 py-3 text-[13px] leading-6 text-ink-secondary sm:px-6">
        These are examples only. Your plan may pay a percentage of each session or cap the amount per visit, which
        changes what you pay.
      </p>
    </div>
  );
}
