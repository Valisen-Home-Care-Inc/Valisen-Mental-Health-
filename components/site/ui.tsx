import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import TrackedLink from "@/components/TrackedLink";
import type { FunnelCtaPlacement, FunnelPage } from "@/lib/analytics";
import { MATCHING_FORM_URL } from "@/lib/intake";
import { CLINIC_CONTACT } from "@/lib/siteConfig";
import { COUPLES_SESSIONS, THERAPY_SESSION_PRICE_MAXIMUM, THERAPY_SESSION_PRICE_MINIMUM, joinList, type Therapist } from "@/lib/therapists";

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

/** Price and reassurance, right beside the first booking button. */
export function PriceNote({ children = `$${THERAPY_SESSION_PRICE_MINIMUM} to $${THERAPY_SESSION_PRICE_MAXIMUM} a session.` }: { children?: ReactNode }) {
  return <p className="vs-price"><strong>First call free, no obligation.</strong> {children}</p>;
}

/** The second, smaller line of a main heading. */
export function HeadingSub({ children }: { children: ReactNode }) {
  return <> <span className="vs-h1sub">{children}</span></>;
}

/** The bright band at the top of most pages. */
/** With `aside` (the short form), the words sit on the left and the form on the right, or right under them on a phone. */
/** `sub` is a longer, plainer subtitle rendered cleanly outside the H1. */
export function Hero({
  title,
  sub,
  size = "",
  lead,
  actions,
  note,
  aside,
  back = { href: "/services", label: "Everything we help with" },
  children,
}: {
  title: ReactNode;
  sub?: ReactNode;
  size?: "" | "md" | "sm" | "xs";
  lead?: ReactNode;
  actions?: ReactNode;
  note?: ReactNode;
  aside?: ReactNode;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  if (aside) {
    return (
      <section className="vs-acc">
        <div className="vs-sec vs-start">
          <div className="vs-stack m">
            <Link href={back.href} className="vs-back">{back.label}</Link>
            <div>
              <h1 className={`vs-h1 ${size}`}>{title}</h1>
              {sub ? <p className="vs-h1sub">{sub}</p> : null}
            </div>
            {lead ? <p className="vs-lead">{lead}</p> : null}
            <div>{actions ? <div className="vs-act">{actions}</div> : null}{note}</div>
            {children}
          </div>
          {aside}
        </div>
      </section>
    );
  }
  return (
    <section className="vs-acc">
      <div className="vs-sec hero">
        <div>
          <h1 className={`vs-h1 ${size}`}>{title}</h1>
          {sub ? <p className="vs-h1sub">{sub}</p> : null}
        </div>
        {lead || actions ? (
          <div className="vs-hero-side">
            {lead ? <p className="vs-lead">{lead}</p> : null}
            {actions ? <div><div className="vs-act">{actions}</div>{note}</div> : null}
          </div>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** Who's on this page, at a glance, before anyone scrolls. */
export function Faces({ therapists }: { therapists: Therapist[] }) {
  const names = therapists.map((therapist) => therapist.name.split(" ")[0]);
  return (
    <a href="#therapists" className="vs-who">
      <span className="im" aria-hidden="true">
        {therapists.map((therapist) => (
          <Image key={therapist.slug} src={therapist.avatar ?? therapist.photo ?? ""} alt="" width={104} height={104} sizes="52px" />
        ))}
      </span>
      <span>{names.length > 3 ? `Meet the ${names.length} people who can help` : `Meet ${joinList(names)}`}</span>
    </a>
  );
}

export type Faq = { question: string; answer: ReactNode; id?: string };

/** A short run of title and text pairs inside a dropdown. */
export function Pairs({ items }: { items: ReadonlyArray<{ title: string; body: ReactNode }> }) {
  return <>{items.map((item) => <div key={item.title}><h3 className="vs-pt">{item.title}</h3><p>{item.body}</p></div>)}</>;
}

/** Native dropdowns, so answers work without JavaScript and search engines can read them. */
export function Dropdowns({ items, open = "Read more", close = "Close", level: Title = "h3" }: { items: Faq[]; open?: string; close?: string; level?: "h2" | "h3" }) {
  return (
    <div className="vs-dd">
      {items.map((item) => (
        <details key={item.question} id={item.id}>
          <summary>
            <Title>{item.question}</Title>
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

export function HowToStart({ page = "sitewide", href, title, children }: { page?: FunnelPage; href?: string; title?: ReactNode; children?: ReactNode }) {
  return (
    <section className="vs-top">
      <div className="vs-sec vs-duo">
        <div className="vs-stack m">
          <h2 className="vs-h2">How to start</h2>
          {title ? <h3 className="vs-h3 s">{title}</h3> : null}
          {children}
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

export function InsuranceBand({ heading = "Covered by your work plan?", children }: { heading?: string; children?: ReactNode }) {
  return (
    <section className="vs-acc">
      <div className="vs-sec tight vs-duo">
        <h2 className="vs-h2 s">{heading}</h2>
        <div className="vs-stack s">
          {children ? <p className="vs-p">{children}</p> : null}
          <p className="vs-p">Many plans pay part or all of it. For eligible plans we bill Sun Life, Canada Life, Manulife and others for you. Official receipts for other extended health plans.</p>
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
