"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  canonicalizeGoogleAdsPath,
  captureGoogleAdsJourneyFromUrl,
  GOOGLE_ADS_CONSULTATION_FORM_PATHS,
  googleAdsSectionId,
  isCrisisPhoneHref,
  isGoogleAdsFormFieldId,
  isGoogleAdsJourneyActive,
  stageGoogleAdsInternalNavigation,
  type GoogleAdsEventName,
  type GoogleAdsCtaPlacement,
  type GoogleAdsFormFieldId,
} from "@/lib/googleAdsJourney";
import {
  flushGoogleAdsEvents,
  recordGoogleAdsEvent,
  startGoogleAdsTracking,
  type GoogleAdsEventProperties,
} from "@/lib/googleAdsTracking";
import { isSensitiveGoogleAdsMarketingPath } from "@/lib/analyticsBoundary";
import { isGoogleAdsBookingControl, isGoogleAdsBookingCta } from "@/lib/googleAdsBookingControls";

const ACTIVE_WINDOW_MS = 60_000;
const ENGAGEMENT_INTERVAL_MS = 10_000;
/** A short first ping so very brief visits still record real active time. */
const FIRST_ENGAGEMENT_PING_MS = 3_000;
/** Visible time before React hydrated is credited up to one ping's worth. */
const PRE_HYDRATION_CREDIT_MAX_MS = 60_000;
const CONSULTATION_PATHS = new Set([
  "/consultation",
  "/book-consultation",
  "/get-matched",
  "/intake",
]);
const CONSULTATION_FORM_PATHS = new Set<string>(
  GOOGLE_ADS_CONSULTATION_FORM_PATHS,
);

type PageState = {
  path: string;
  exited: boolean;
};

function safePlacement(element: Element): GoogleAdsCtaPlacement {
  if (element.closest("header, nav")) return "navigation";
  if (element.closest("footer")) return "footer";
  if (element.closest("form")) return "form";
  return "main";
}

function clickedElement(target: EventTarget | null): Element | null {
  if (target instanceof Element) return target;
  return target instanceof Node ? target.parentElement : null;
}

function consultationFieldId(element: Element): GoogleAdsFormFieldId | null {
  if (!(element instanceof HTMLElement)) return null;
  const field = element.closest<HTMLElement>("[data-google-ads-field-id]");
  const declaredId = field?.dataset.googleAdsFieldId;
  if (isGoogleAdsFormFieldId(declaredId)) return declaredId;
  if (isGoogleAdsFormFieldId(element.id)) return element.id;
  if (element.matches('input[type="checkbox"]')) return "consent";
  if (element.matches('button[aria-pressed]')) return "availability";
  return null;
}

function consultationFormField(element: Element): GoogleAdsFormFieldId | null {
  if (!element.closest("[data-google-ads-consultation-form='true']")) {
    return null;
  }
  return consultationFieldId(element);
}

function therapistIdFromPath(pathname: string): string | undefined {
  const match = pathname.match(/^\/therapists\/([a-z0-9]+(?:-[a-z0-9]+)*)$/);
  return match?.[1]?.slice(0, 80);
}

function isPlainPrimaryClick(event: MouseEvent, anchor: HTMLAnchorElement): boolean {
  return (
    event.button === 0 &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.shiftKey &&
    anchor.target !== "_blank" &&
    !anchor.hasAttribute("download")
  );
}

/**
 * Records only closed, structural interaction fields for a signed Ads journey.
 * It never reads labels, text content, form values, query values,
 * hashes, quiz answers, or the destination of an external link.
 */
export default function GoogleAdsJourneyBoundary() {
  const pathname = usePathname();
  const lastPageViewRef = useRef<string | null>(null);
  const pageStateRef = useRef<PageState | null>(null);

  useEffect(() => {
    // Review visits must not create campaign sessions or conversion signals.
    if (pathname === "/ads-preview" || pathname.startsWith("/ads-preview/")) return;
    if (/^\/(ohip-therapy|referrals)(\/|$)/.test(pathname)) return;
    captureGoogleAdsJourneyFromUrl();
    if (
      !isGoogleAdsJourneyActive() ||
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/c" ||
      pathname.startsWith("/c/")
    ) {
      return;
    }

    if (!startGoogleAdsTracking()) return;
    const recordPageEvent = (
      event: GoogleAdsEventName,
      properties: GoogleAdsEventProperties = {},
    ) => recordGoogleAdsEvent(event, { ...properties, path: pathname });
    const firstPageOfDocument = lastPageViewRef.current === null;
    if (lastPageViewRef.current !== pathname) {
      lastPageViewRef.current = pathname;
      pageStateRef.current = { path: pathname, exited: false };
      recordPageEvent("page_viewed");
    }

    const focusedFields = new Set<GoogleAdsFormFieldId>();
    const enteredFields = new Set<GoogleAdsFormFieldId>();
    const viewedSections = new Set<string>();
    const observedSections = new WeakSet<Element>();
    const reachedScrollDepths = new Set<25 | 50 | 75 | 100>();
    let currentSectionId: string | undefined;
    let lastActivityAt = Date.now();
    let lastEngagementAt = Date.now();
    // The visitor just clicked an ad, so a visible document is an engaged one
    // until a blur/hidden signal says otherwise. `document.hasFocus()` is
    // unreliable before the first interaction on several mobile browsers and
    // used to leave short visits with zero recorded active time.
    let engagementWindowOpen = document.visibilityState === "visible";
    if (firstPageOfDocument && engagementWindowOpen) {
      // Credit the visible time between navigation start and hydration; on
      // slow mobile connections that is often most of a short visit.
      const navigationStart =
        typeof performance !== "undefined" && typeof performance.now === "function"
          ? Date.now() - Math.max(0, performance.now())
          : Date.now();
      lastEngagementAt = Math.max(
        navigationStart,
        Date.now() - PRE_HYDRATION_CREDIT_MAX_MS,
      );
    }

    const flushActiveTime = (now = Date.now()) => {
      const eligibleEnd = Math.min(now, lastActivityAt + ACTIVE_WINDOW_MS);
      const engagedMs = engagementWindowOpen
        ? Math.max(0, eligibleEnd - lastEngagementAt)
        : 0;
      lastEngagementAt = now;
      if (engagedMs < 1) return;
      recordPageEvent("engagement_ping", {
        sectionId: currentSectionId,
        engagedMs: Math.min(60_000, Math.round(engagedMs)),
      });
    };

    const markExited = () => {
      const pageState = pageStateRef.current;
      if (!pageState || pageState.path !== pathname || pageState.exited) return;
      flushActiveTime();
      pageState.exited = true;
      recordPageEvent("page_exited", {
        sectionId: currentSectionId,
      });
    };

    const markActivity = () => {
      const now = Date.now();
      if (now > lastActivityAt + ACTIVE_WINDOW_MS) flushActiveTime(now);
      lastActivityAt = now;
    };

    const sectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
              if (!visible) return;
              const sectionId = visible.target.getAttribute("data-google-ads-section-id");
              if (!sectionId) return;
              if (currentSectionId && currentSectionId !== sectionId) {
                flushActiveTime();
              }
              currentSectionId = sectionId;
              if (viewedSections.has(sectionId)) return;
              viewedSections.add(sectionId);
              recordPageEvent("section_viewed", { sectionId });
            },
            { threshold: [0.35, 0.65] },
          );

    const observeSections = () => {
      const sections = Array.from(document.querySelectorAll("main section"));
      sections.forEach((section, index) => {
        if (observedSections.has(section)) return;
        observedSections.add(section);
        const sectionId = googleAdsSectionId(index + 1);
        section.setAttribute("data-google-ads-section-id", sectionId);
        if (sectionObserver) {
          sectionObserver.observe(section);
        } else if (index === 0 && !viewedSections.has(sectionId)) {
          currentSectionId = sectionId;
          viewedSections.add(sectionId);
          recordPageEvent("section_viewed", { sectionId });
        }
      });
    };

    observeSections();
    const mutationObserver = new MutationObserver(observeSections);
    if (document.body) {
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    const recordScrollDepth = () => {
      const scrollable = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = scrollable === 0 ? 1 : Math.min(1, window.scrollY / scrollable);
      for (const depth of [25, 50, 75, 100] as const) {
        if (ratio * 100 < depth || reachedScrollDepths.has(depth)) continue;
        reachedScrollDepths.add(depth);
        recordPageEvent("scroll_depth_reached", {
          sectionId: currentSectionId,
          scrollDepth: depth,
        });
      }
    };

    const onFocus = (event: FocusEvent) => {
      if (!CONSULTATION_FORM_PATHS.has(canonicalizeGoogleAdsPath(pathname))) return;
      const element = clickedElement(event.target);
      if (!element) return;
      const targetId = consultationFormField(element);
      if (!targetId || focusedFields.has(targetId)) return;
      focusedFields.add(targetId);
      recordPageEvent("form_field_focused", {
        sectionId: currentSectionId,
        targetType: "form_field",
        targetId,
      });
    };

    /** Records only that a field received input; the field value is never read. */
    const recordFieldEntry = (element: Element | null) => {
      if (!element || !CONSULTATION_FORM_PATHS.has(canonicalizeGoogleAdsPath(pathname))) {
        return;
      }
      const targetId = consultationFormField(element);
      if (!targetId || enteredFields.has(targetId)) return;
      enteredFields.add(targetId);
      recordPageEvent("form_field_entered", {
        sectionId: currentSectionId,
        targetType: "form_field",
        targetId,
      });
    };

    const onInput = (event: Event) => {
      const element = clickedElement(event.target);
      // Let the form's own change handler record `form_started` first.
      queueMicrotask(() => recordFieldEntry(element));
    };

    const onClick = (event: MouseEvent) => {
      const origin = clickedElement(event.target);
      const actionable = origin?.closest("a, button, [role='button']");
      if (!actionable) return;

      // Availability uses pressed buttons rather than a native input. Treat
      // the first selection as field entry without inspecting the selection.
      queueMicrotask(() => recordFieldEntry(actionable));

      const sectionId =
        actionable.closest("section")?.getAttribute("data-google-ads-section-id") ||
        currentSectionId;
      const ctaPlacement = safePlacement(actionable);
      const declaredControl = actionable.getAttribute("data-google-ads-control-id");
      const control = isGoogleAdsBookingControl(declaredControl) ? declaredControl : undefined;
      if (control && isGoogleAdsBookingCta(control)) {
        recordPageEvent("consultation_cta_clicked", { sectionId, targetType: "consultation", targetPath: canonicalizeGoogleAdsPath(pathname), targetId: control, ctaPlacement });
        return;
      }

      if (actionable instanceof HTMLAnchorElement) {
        const rawHref = actionable.getAttribute("href") || "";
        if (!rawHref || isCrisisPhoneHref(rawHref)) return;

        if (rawHref.toLowerCase().startsWith("tel:")) {
          recordPageEvent("phone_clicked", {
            sectionId,
            targetType: "phone",
            ctaPlacement,
          });
          return;
        }
        if (rawHref.toLowerCase().startsWith("mailto:")) {
          recordPageEvent("email_clicked", {
            sectionId,
            targetType: "email",
            ctaPlacement,
          });
          return;
        }

        let destination: URL;
        try {
          destination = new URL(rawHref, window.location.href);
        } catch {
          return;
        }

        if (destination.origin !== window.location.origin) {
          recordPageEvent("external_link_clicked", {
            sectionId,
            targetType: "external",
            ctaPlacement,
          });
          if (isPlainPrimaryClick(event, actionable)) markExited();
          return;
        }

        const targetPath = canonicalizeGoogleAdsPath(destination.pathname);
        const therapistId = therapistIdFromPath(destination.pathname);
        if (CONSULTATION_PATHS.has(destination.pathname)) {
          recordPageEvent("consultation_cta_clicked", {
            sectionId,
            targetType: "consultation",
            targetPath,
            ctaPlacement,
          });
        } else if (therapistId) {
          recordPageEvent("therapist_profile_clicked", {
            sectionId,
            targetType: "therapist",
            targetPath,
            therapistId,
            ctaPlacement,
          });
        } else if (destination.pathname === "/quiz") {
          recordPageEvent("quiz_clicked", {
            sectionId,
            targetType: "quiz",
            targetPath,
            ctaPlacement,
          });
        } else {
          recordPageEvent("internal_link_clicked", {
            sectionId,
            targetType: "navigation",
            targetPath,
            ctaPlacement,
          });
        }

        const changesPage = destination.pathname !== window.location.pathname;
        if (changesPage && isPlainPrimaryClick(event, actionable)) {
          markExited();

          // Keep a document that loaded marketing tags from surviving into a
          // sensitive form/quiz route (and vice versa) through Next navigation.
          if (
            isSensitiveGoogleAdsMarketingPath(destination.pathname) ||
            isSensitiveGoogleAdsMarketingPath(window.location.pathname)
          ) {
            event.preventDefault();
            event.stopPropagation();
            stageGoogleAdsInternalNavigation(destination.pathname);
            void flushGoogleAdsEvents(true);
            window.location.assign(destination.href);
          }
        }
        return;
      }

      const button = actionable.closest("button, [role='button']");
      if (!button) return;
      const isSubmit =
        button instanceof HTMLButtonElement && button.type === "submit";
      recordPageEvent("control_clicked", {
        sectionId,
        targetType: "button",
        targetId: control || (isSubmit ? "submit" : "button"),
        ctaPlacement,
      });
    };

    const onChange = (event: Event) => {
      const element = clickedElement(event.target);
      if (!(element instanceof HTMLSelectElement)) return;
      const control = element.getAttribute("data-google-ads-control-id");
      if (isGoogleAdsBookingControl(control)) recordPageEvent("control_clicked", { targetType: "button", targetId: control, ctaPlacement: safePlacement(element) });
    };

    const onPageHide = () => {
      markExited();
      void flushGoogleAdsEvents(true);
    };
    const onVisibilityChange = () => {
      flushActiveTime();
      engagementWindowOpen =
        document.visibilityState === "visible" && document.hasFocus();
      lastEngagementAt = Date.now();
      if (document.visibilityState === "hidden") {
        void flushGoogleAdsEvents(true);
      } else {
        markActivity();
      }
    };

    const onWindowFocus = () => {
      flushActiveTime();
      engagementWindowOpen = document.visibilityState === "visible";
      lastEngagementAt = Date.now();
      markActivity();
    };

    const onWindowBlur = () => {
      flushActiveTime();
      engagementWindowOpen = false;
      lastEngagementAt = Date.now();
    };

    const firstEngagementTimer = window.setTimeout(() => {
      flushActiveTime();
    }, FIRST_ENGAGEMENT_PING_MS);
    const engagementTimer = window.setInterval(() => {
      flushActiveTime();
    }, ENGAGEMENT_INTERVAL_MS);

    document.addEventListener("click", onClick, true);
    document.addEventListener("focusin", onFocus, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("change", onChange, true);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("focus", onWindowFocus);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("pointerdown", markActivity, { passive: true });
    window.addEventListener("keydown", markActivity);
    window.addEventListener("scroll", markActivity, { passive: true });
    window.addEventListener("scroll", recordScrollDepth, { passive: true });
    window.addEventListener("touchstart", markActivity, { passive: true });
    recordScrollDepth();

    return () => {
      markExited();
      void flushGoogleAdsEvents();
      window.clearTimeout(firstEngagementTimer);
      window.clearInterval(engagementTimer);
      mutationObserver.disconnect();
      sectionObserver?.disconnect();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("focusin", onFocus, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("change", onChange, true);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("focus", onWindowFocus);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("pointerdown", markActivity);
      window.removeEventListener("keydown", markActivity);
      window.removeEventListener("scroll", markActivity);
      window.removeEventListener("scroll", recordScrollDepth);
      window.removeEventListener("touchstart", markActivity);
    };
  }, [pathname]);

  return null;
}
