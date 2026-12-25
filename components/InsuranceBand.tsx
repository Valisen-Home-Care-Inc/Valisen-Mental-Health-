import Link from "next/link";
import { directBillingProviderNames } from "@/lib/insuranceProviders";

/** Slim insurance note: confirmed direct billing only, no unconfirmed insurers. */
export default function InsuranceBand() {
  return (
    <div className="border-y-[0.5px] border-hairline-light bg-canvas">
      <div className="container-v flex flex-col items-start justify-between gap-3 py-8 md:flex-row md:items-center">
        <p className="text-[14px] text-ink">
          <span className="font-semibold">Direct billing with {directBillingProviderNames()}</span>
          <span className="text-ink-secondary"> for eligible private psychotherapy. Official receipts for other extended health plans.</span>
        </p>
        <Link href="/insurance" className="inline-flex min-h-11 shrink-0 items-center text-[14px] font-semibold text-teal-dark no-underline hover:underline">
          Coverage details →
        </Link>
      </div>
    </div>
  );
}
