"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import TrackedLink from "@/components/TrackedLink";
import type { HelpGroup } from "@/components/site/helpGroups";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

/** Laptop bar: only what someone looking for a therapist needs. Everything else sits under More. */
const MAIN = [
  { href: "/therapists", label: "Therapists" },
  { href: "/insurance", label: "Insurance" },
];
const MORE = [
  { href: "/about", label: "About" },
  { href: "/ohip-psychotherapy", label: "OHIP psychotherapy" },
  { href: "/referrals", label: "For providers" },
  { href: "/faq", label: "Questions" },
  { href: "/resources", label: "Articles" },
  { href: "/contact", label: "Contact us" },
];
/** Phone menu: big links first, small ones after. */
const PHONE_MAIN = [...MAIN, ...MORE.slice(1, 3), MORE[0]];
const PHONE_SMALL = MORE.slice(3);

/** /referrals has its own security policy, so links in and out of it load the page fully. */
export function SiteLink({ href, plain, children, ...rest }: { href: string; plain?: boolean; children: ReactNode; onClick?: () => void; "aria-current"?: "page" | undefined }) {
  return plain || href.startsWith("/referrals") ? <a href={href} {...rest}>{children}</a> : <Link href={href} {...rest}>{children}</Link>;
}

export default function SiteHeader({
  bookingHref = MATCHING_FORM_URL,
  hideBooking = false,
  plain = false,
  action,
  groups = [],
}: {
  /** Links to every topic page. Passed in so the page text behind them stays off the client. */
  groups?: HelpGroup[];
  bookingHref?: string;
  hideBooking?: boolean;
  plain?: boolean;
  /** Replaces the booking button, for example with "Refer a patient". */
  action?: { href: string; label: string };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? ("page" as const) : undefined);

  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const book = (className: string) =>
    action ? (
      <a href={action.href} className={className} onClick={close}>{action.label}</a>
    ) : hideBooking ? null : (
      <TrackedLink href={bookingHref} event="consultation_request_clicked" page="sitewide" placement="navigation" className={className} onClick={close}>
        Book a free consultation
      </TrackedLink>
    );

  return (
    <header className="vs-head">
      <div className="in">
        <SiteLink href="/" plain={plain}>
          <Image src="/valisen-logo.png" alt="Valisen Mental Health, home" width={950} height={330} sizes="160px" priority />
        </SiteLink>
        <nav className="vs-nav" aria-label="Main">
          <div className="vs-more vs-mega">
            <SiteLink href="/services" plain={plain} aria-current={current("/services")}>What we help with</SiteLink>
            <div className="sub"><div className="box">
              {groups.map((group) => (
                <div key={group.key}>
                  <p>{group.title}</p>
                  {[...group.links, ...group.more].map((link) => <SiteLink key={link.href} href={link.href} plain={plain} aria-current={current(link.href)}>{link.label}</SiteLink>)}
                </div>
              ))}
            </div></div>
          </div>
          {MAIN.map((link) => (
            <SiteLink key={link.href} href={link.href} plain={plain} aria-current={current(link.href)}>{link.label}</SiteLink>
          ))}
          <div className="vs-more">
            <button type="button" aria-haspopup="true" data-current={MORE.some((link) => current(link.href)) || undefined}>More</button>
            <div className="sub"><div className="box">
              {MORE.map((link) => <SiteLink key={link.href} href={link.href} plain={plain} aria-current={current(link.href)}>{link.label}</SiteLink>)}
            </div></div>
          </div>
        </nav>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {book("vs-pill sm bk")}
          <button type="button" className="vs-pill sm vs-menu" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((value) => !value)}>
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="site-menu" className="vs-sheet" aria-label="Menu">
          <details className="vs-mhelp">
            <summary>What we help with</summary>
            {groups.map((group) => (
              <div key={group.key}>
                <p>{group.title}</p>
                <div className="pl">{[...group.links, ...group.more].map((link) => <SiteLink key={link.href} href={link.href} plain={plain} onClick={close}>{link.label}</SiteLink>)}</div>
              </div>
            ))}
          </details>
          {PHONE_MAIN.map((link) => <SiteLink key={link.href} href={link.href} plain={plain} onClick={close} aria-current={current(link.href)}>{link.label}</SiteLink>)}
          <div className="small">
            {PHONE_SMALL.map((link) => <SiteLink key={link.href} href={link.href} plain={plain} onClick={close}>{link.label}</SiteLink>)}
          </div>
          <div className="vs-act">
            {book("vs-pill acc")}
            <a href={CLINIC_CONTACT.phoneHref} className="vs-pill line">Call {CLINIC_CONTACT.phoneDisplay}</a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
