import type { ReactNode } from "react";
import { helpGroups } from "@/components/site/helpGroups";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { accentVars, siteFont } from "@/components/site/theme";
import "@/components/site/site.css";

/**
 * Wraps every public page in the current look. Pages that aren't meant to
 * change (ads, admin, quiz links, thank-you) keep NavBar and Footer instead.
 */
export default function SiteShell({
  children,
  bookingHref,
  hideBooking,
  action,
  plain,
  seal,
  skin = false,
  loud = false,
  lang,
  sticky,
}: {
  children: ReactNode;
  bookingHref?: string;
  hideBooking?: boolean;
  action?: { href: string; label: string };
  /** Full page loads for every link. Used by /referrals. */
  plain?: boolean;
  seal?: boolean;
  /** Restyles forms and long text written before this look. */
  skin?: boolean;
  /** With skin: makes section headings as big as on the newer pages. */
  loud?: boolean;
  lang?: string;
  /** Phone-only booking bar. */
  sticky?: ReactNode;
}) {
  return (
    <div className={`vs ${siteFont.variable} ${sticky ? "has-sticky" : ""}`} style={accentVars}>
      <a href="#main" className="vs-skip">{lang === "fr-CA" ? "Aller au contenu" : "Skip to the page"}</a>
      <SiteHeader groups={helpGroups()} bookingHref={bookingHref} hideBooking={hideBooking} action={action} plain={plain} lang={lang} />
      <main id="main" lang={lang} className={`vs-w ${skin ? "vs-skin" : ""} ${loud ? "vs-loud" : ""}`}>{children}</main>
      {sticky}
      <SiteFooter plain={plain} seal={seal} lang={lang} />
    </div>
  );
}
