"use client";

import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";

const KEY = "valisen:referrals-return-path";

function isSitePath(path: string | null): path is string {
  return Boolean(path && path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/referrals"));
}

/**
 * Mounted on the main site. When a visitor follows any link into the provider
 * portal, remember the page they came from (this tab only). Works even on
 * pages that send no Referer header.
 */
export function ReferralsReturnMarker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link) return;
      const url = new URL((link as HTMLAnchorElement).href, window.location.href);
      if (url.origin !== window.location.origin || !url.pathname.startsWith("/referrals")) return;
      if (window.location.pathname.startsWith("/referrals")) return;
      try {
        sessionStorage.setItem(KEY, window.location.pathname + window.location.search);
      } catch {
        /* storage unavailable: the Referer fallback below still applies */
      }
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}

/**
 * Shown in the provider portal only to visitors who arrived from the main site.
 * Physicians given the /referrals link directly never see it.
 */
export function ReferralsReturnLink({ className, barClassName }: { className?: string; barClassName?: string }) {
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => {
    let path: string | null = null;
    try {
      path = sessionStorage.getItem(KEY);
    } catch {
      path = null;
    }
    if (!isSitePath(path) && document.referrer) {
      try {
        const ref = new URL(document.referrer);
        if (ref.origin === window.location.origin) path = ref.pathname + ref.search;
      } catch {
        path = null;
      }
    }
    if (isSitePath(path)) {
      setHref(path);
      try {
        sessionStorage.setItem(KEY, path);
      } catch {
        /* ignore */
      }
    }
  }, []);
  if (!href) return null;
  return (
    <div className={barClassName}>
      <div className="container-v">
        <a href={href} className={className}>
          <ArrowLeft size={14} aria-hidden="true" />
          Back to the Valisen website
        </a>
      </div>
    </div>
  );
}
