"use client";

import { useState, type ReactNode } from "react";
import InsurerFinder from "@/components/InsurerFinder";

/** The button that opens the insurer list, with whatever sits beside it. */
export default function InsurerToggle({
  bookingHref,
  openLabel,
  closeLabel,
  children,
  row = false,
}: {
  bookingHref: string;
  openLabel: string;
  closeLabel: string;
  children?: ReactNode;
  /** Puts the text on the left and the button on the right. */
  row?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const button = (
    <button type="button" className="vs-pill ink" aria-expanded={open} aria-controls="insurer-list" onClick={() => setOpen((value) => !value)}>
      {open ? closeLabel : openLabel}
    </button>
  );
  return (
    <>
      <div className="vs-act" style={row ? { justifyContent: "space-between", gap: "28px 72px" } : undefined}>
        {row ? <>{children}{button}</> : <>{button}{children}</>}
      </div>
      <div id="insurer-list">{open ? <InsurerFinder bookingHref={bookingHref} /> : null}</div>
    </>
  );
}
