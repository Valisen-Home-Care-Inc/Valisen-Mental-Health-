import type { CSSProperties } from "react";
import localFont from "next/font/local";

/** Hosted here, not on Google, because the referral and OHIP pages only allow our own files. */
export const siteFont = localFont({
  src: "./fonts/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--vs-font",
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

const PLUM = "#35123F";
const PEACH = "#FFB58F";
const WHITE = "#FFFFFF";

/**
 * THE ONE PLACE TO CHANGE THE SITE'S COLOUR. Any background can be a gradient.
 * hero: first and last section. cta: the booking button on it. band: the other
 * coloured sections. card: the open therapist. soft: accent as text on dark.
 * navy is the dark colour for text, dark sections and the footer, whatever its hue.
 */
export const accentVars = {
  "--hero": "linear-gradient(112deg,#35123F 0%,#8C2B52 100%)",
  "--hero-ink": WHITE,
  "--cta": PEACH,
  "--cta-ink": PLUM,
  "--band": "linear-gradient(112deg,#FFB58F,#FFD9A8)",
  "--band-ink": PLUM,
  "--card": PEACH,
  "--accent": PEACH,
  "--accent-ink": PLUM,
  "--accent-soft": PEACH,
  "--pill": PLUM,
  "--pill-ink": WHITE,
  "--navy": PLUM,
  "--panel": "#542D5E",
  "--line": "#71497B",
  "--faint": "#E0CFE4",
  "--light": "#F7F0F5",
  "--rule": "#D6C6D9",
  "--mute": "#664E6E",
} as CSSProperties;
