"use client";

import Link from "next/link";
import { PRIVATE_PAY_ACKNOWLEDGEMENT_LOCALIZED } from "@/lib/privatePayAcknowledgement";
import type { LandingLocale } from "@/lib/paidSearchLocale";

/**
 * Required checkbox for private psychotherapy consultation forms. Styling is
 * inherited from the host form so it sits naturally beside existing consent.
 */
export default function PrivatePayAcknowledgement({
  checked,
  onChange,
  disabled,
  locale = "en",
  className = "flex gap-2.5 rounded-[14px] bg-canvas p-3 text-[12px] leading-5 text-ink-secondary",
  inputClassName = "mt-0.5 h-5 w-5 shrink-0 accent-teal",
  showOhipLink = true,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  locale?: LandingLocale;
  className?: string;
  inputClassName?: string;
  showOhipLink?: boolean;
}) {
  return (
    <label className={className}>
      <input
        type="checkbox"
        required
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className={inputClassName}
      />
      <span>
        {PRIVATE_PAY_ACKNOWLEDGEMENT_LOCALIZED[locale]}
        {showOhipLink && locale === "en" ? (
          <>
            {" "}
            <Link href="/ohip-psychotherapy" target="_blank" className="text-teal underline">
              About OHIP-covered options
            </Link>
          </>
        ) : null}
      </span>
    </label>
  );
}
