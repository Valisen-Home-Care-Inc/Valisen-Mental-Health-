"use client";
import { usePathname } from "next/navigation";
import GlobalFunnelClickTracker from "./GlobalFunnelClickTracker";
import { shouldLoadSiteAnalytics } from "@/lib/analyticsBoundary";
import { getCheckpointSessionStorage, readCheckpointSession } from "@/lib/checkpoints/session";
import { isGoogleAdsJourneyActive } from "@/lib/googleAdsJourney";

/** Only first-party measurement runs in the clinic application. Third-party
 * scripts would survive client navigation from a public page into intake. */
export default function SiteAnalyticsBoundary() {
  const path=usePathname();
  if (typeof window==="undefined" || !shouldLoadSiteAnalytics(path) || isGoogleAdsJourneyActive() || readCheckpointSession(getCheckpointSessionStorage())) return null;
  return <GlobalFunnelClickTracker/>;
}
