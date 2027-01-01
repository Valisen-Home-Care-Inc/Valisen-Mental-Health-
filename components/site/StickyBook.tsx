"use client";

import { useEffect, useState } from "react";
import TrackedLink from "@/components/TrackedLink";
import type { FunnelPage } from "@/lib/analytics";

/** Phone-only booking button. Appears after the first screen and steps aside at the form. */
export default function StickyBook({ label, href = "#book", page = "sitewide", therapistId, lang }: { label: string; href?: string; page?: FunnelPage; therapistId?: string; lang?: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => {
      const form = document.getElementById("book")?.getBoundingClientRect();
      const foot = document.querySelector(".vs-foot")?.getBoundingClientRect();
      const blocked = (form && form.top < window.innerHeight && form.bottom > 80) || (foot && foot.top < window.innerHeight);
      setVisible(window.scrollY > 620 && !blocked);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  if (!visible) return null;
  return (
    <div className="vs-sticky" lang={lang}>
      <TrackedLink href={href} event="consultation_request_clicked" page={page} placement="mobile_sticky" therapistId={therapistId} className="vs-pill acc">{label}</TrackedLink>
    </div>
  );
}
