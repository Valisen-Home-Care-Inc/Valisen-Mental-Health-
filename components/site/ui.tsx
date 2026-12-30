import type { ReactNode } from "react";
import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";
import type { FunnelCtaPlacement, FunnelPage } from "@/lib/analytics";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { CLINIC_CONTACT } from "@/lib/siteConfig";
import { COUPLES_SESSIONS, THERAPY_SESSION_PRICE_MAXIMUM, THERAPY_SESSION_PRICE_MINIMUM } from "@/lib/therapists";

export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={down ? 2.8 : 2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={down ? "M5 9l7 7 7-7" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  );
}

type Look = "acc" | "ink" | "line" | "navy";

export function BookPill({
  href = MATCHING_FORM_URL,
  look = "acc",
  page = "sitewide",
  placement = "consultation_primary",
  therapistId,
  lang,
  className = "",
  children = "Book a free consultation",
}: {
  href?: string;
  look?: Look;
  page?: FunnelPage;
  placement?: FunnelCtaPlacement;
  therapistId?: string;
  lang?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <TrackedLink href={href} event="consultation_request_clicked" page={page} placement={placement} therapistId={therapistId} className={`vs-pill ${look} ${className}`}>
      <span lang={lang}>{children}</span>
      <Arrow />
    </TrackedLink>
  );
}

export function CallPill({ page = "sitewide", children = `Call ${CLINIC_CONTACT.phoneDisplay}` }: { page?: FunnelPage; children?: ReactNode }) {
  return (
    <TrackedLink href="tel:613-707-0333" event="phone_clicked" page={page} placement="hero_phone" className="vs-pill line">
      {children}
    </TrackedLink>
  );
}

export function LinkPill({ href, look = "line", children }: { href: string; look?: Look; children: ReactNode }) {
  return <Link href={href} className={`vs-pill ${look}`}>{children}</Link>;
}

/** The bright band at the top of most pages. */
export function Hero({ title, size = "", lead, actions, children }: { title: ReactNode; size?: "" | "md" | "sm" | "xs"; lead?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <section className="vs-acc">
      <div className="vs-sec hero">
        <h1 className={`vs-h1 ${size}`}>{title}</h1>
        {lead || actions ? (
          <div className="vs-hero-side">
            {lead ? <p className="vs-lead">{lead}</p> : null}
            {actions ? <div className="vs-act">{actions}</div> : null}
          </div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export type Faq = { question: string; answer: ReactNode; id?: string };

/** Native dropdowns, so answers work without JavaScript and search engines can read them. */
export function Dropdowns({ items, open = "Read more", close = "Close" }: { items: Faq[]; open?: string; close?: string }) {
  return (
    <div className="vs-dd">
      {items.map((item) => (
        <details key={item.question} id={item.id}>
          <summary>
            <h3>{item.question}</h3>
            <span className="vs-tx"><span className="o">{open}</span><span className="c">{close}</span><Arrow down /></span>
          </summary>
          <div className="bd">{typeof item.answer === "string" ? <p>{item.answer}</p> : item.answer}</div>
        </details>
      ))}
    </div>
  );
}

export function Questions({ items, heading = "Common questions", light = false, children }: { items: Faq[]; heading?: string; light?: boolean; children?: ReactNode }) {
  return (
    <section className={light ? "vs-light" : undefined}>
      <div className="vs-sec vs-stack">
        <h2 className="vs-h2">{heading}</h2>
        <Dropdowns items={items} />
        {children}
      </div>
    </section>
  );
}

/** Closing bright band. */
export function Closing({ title, children, actions }: { title: ReactNode; children?: ReactNode; actions: ReactNode }) {
  return (
    <section className="vs-acc">
      <div className="vs-sec vs-stack m">
        <h2 className="vs-hb">{title}</h2>
        {children ? <p className="vs-lead">{children}</p> : null}
        <div className="vs-act">{actions}</div>
      </div>
    </section>
  );
}

export function PriceTable() {
  return (
    <table className="vs-tab">
      <tbody>
        <tr><th scope="row">Free consultation, 20 minutes</th><td className="r">Free</td></tr>
        <tr><th scope="row">Individual, 50 minutes</th><td className="r">${THERAPY_SESSION_PRICE_MINIMUM} to ${THERAPY_SESSION_PRICE_MAXIMUM}</td></tr>
        {COUPLES_SESSIONS.map((session) => (
          <tr key={session.minutes}><th scope="row">Couples, {session.minutes} minutes</th><td className="r">${session.price}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

export function HowToStart({ page = "sitewide", href }: { page?: FunnelPage; href?: string }) {
  return (
    <section className="vs-top">
      <div className="vs-sec vs-duo">
        <div className="vs-stack m">
          <h2 className="vs-h2">How to start</h2>
          <div className="vs-act"><BookPill page={page} placement="final_primary" href={href} /></div>
        </div>
        <ol className="vs-steps">
          <li>Send us a short request and tell us who you&apos;d like to talk to. If you&apos;re not sure, we&apos;ll suggest someone.</li>
          <li>Have your free consultation by phone. Ask about their approach, the fee, and your insurance.</li>
          <li>If it feels right, book your first session. If it doesn&apos;t, try someone else.</li>
        </ol>
      </div>
    </section>
  );
}

export function InsuranceBand() {
  return (
    <section className="vs-acc">
      <div className="vs-sec tight vs-duo">
        <h2 className="vs-h2 s">Covered by your work plan?</h2>
        <div className="vs-stack s">
          <p className="vs-p">Many plans pay part or all of it. For eligible plans we bill Sun Life, Canada Life, Manulife and others for you.</p>
          <div className="vs-act">
            <LinkPill href="/insurance" look="ink">Check your insurer</LinkPill>
            <BookPill look="line" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function GoList({ items, half = false }: { items: Array<{ href: string; title: ReactNode; body?: ReactNode }>; half?: boolean }) {
  return (
    <ul className={`vs-gos ${half ? "half" : ""}`}>
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="vs-go">
            <span><b>{item.title}</b>{item.body}</span>
            <Arrow />
          </Link>
        </li>
      ))}
    </ul>
  );
}
