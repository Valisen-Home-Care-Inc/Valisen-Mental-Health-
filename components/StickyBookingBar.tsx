"use client";

import { useEffect, useState } from "react";
import TrackedLink from "@/components/TrackedLink";

/** Phone-only booking button. Appears after the hero and steps aside at the form. */
export default function StickyBookingBar({ label }: { label: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => {
      const form = document.getElementById("book")?.getBoundingClientRect();
      const reachedForm = form ? form.top < window.innerHeight : false;
      setVisible(window.scrollY > 620 && !reachedForm);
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
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:hidden">
      <TrackedLink href="#book" event="consultation_request_clicked" page="sitewide" placement="hero_primary" className="btn-primary min-h-[50px] w-full justify-center">
        {label}
      </TrackedLink>
    </div>
  );
}
