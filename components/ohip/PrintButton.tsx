"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary min-h-12 gap-2 print:hidden">
      <Printer size={16} aria-hidden="true" />
      Print or save as PDF
    </button>
  );
}
