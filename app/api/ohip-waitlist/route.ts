import { createHash } from "node:crypto";
import { NextRequest, NextResponse, after } from "next/server";
import { OHIP_REQUIRED_CONSENT, OHIP_WAITLIST_ACTION, validateOhipWaitlist } from "@/lib/ohipWaitlist";
import { hasJsonContentType, isSameOriginRequest, readBoundedJson } from "@/lib/server/httpRequestSecurity";
import { sendOhipWaitlistAlert, sendOhipWaitlistConfirmation } from "@/lib/server/ohipWaitlistAlert";
import { ohipWaitlistReadiness, registerOnWaitlist } from "@/lib/server/ohipWaitlistStore";
import { isRateLimited } from "@/lib/server/rateLimit";
import { verifyTurnstile } from "@/lib/server/turnstile";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const respond = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" },
  });

const SUBMISSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Reports only whether online registration is open; never which setting is missing. */
export async function GET() {
  return respond({ open: ohipWaitlistReadiness().enabled });
}

export async function POST(request: NextRequest) {
  const readiness = ohipWaitlistReadiness();
  if (!readiness.enabled) {
    return respond({ error: `Online registration is not open yet. Please call ${CLINIC_CONTACT.phoneDisplay}.` }, 503);
  }
  if (!isSameOriginRequest(request)) return respond({ error: "Invalid request origin." }, 403);
  if (!hasJsonContentType(request)) return respond({ error: "A JSON request is required." }, 415);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(`ohip-waitlist:${ip}`, 5, 600_000)) {
    return respond({ error: "Too many attempts. Please wait a few minutes and try again." }, 429);
  }
  const body = await readBoundedJson(request, 6_000);
  if (!body.ok || !body.value || typeof body.value !== "object" || Array.isArray(body.value)) {
    return respond({ error: "Invalid request." }, body.ok ? 400 : body.reason === "too_large" ? 413 : 400);
  }
  const input = body.value as Record<string, unknown>;
  // Honeypot: real visitors never see or fill this field.
  if (input.website) return respond({ error: "Unable to submit this request." }, 400);
  if (
    typeof input.submissionId !== "string" ||
    !SUBMISSION_ID.test(input.submissionId) ||
    input.requiredConsentVersion !== OHIP_REQUIRED_CONSENT.version
  ) {
    return respond({ error: "This form has been updated. Please reload the page and try again." }, 400);
  }
  const validation = validateOhipWaitlist(input.fields);
  if (!validation.ok) return respond({ error: "Please review the highlighted fields.", errors: validation.errors }, 422);

  const verification = await verifyTurnstile(
    request,
    input.turnstileToken,
    OHIP_WAITLIST_ACTION,
    createHash("sha256").update(input.submissionId).digest("hex"),
  );
  if (!verification.ok) {
    return respond({ error: "Security verification could not be completed. Please try again." }, verification.reason === "invalid" ? 400 : 503);
  }

  try {
    const result = await registerOnWaitlist(validation.data, input.submissionId, readiness.mode);
    if (!result.replay && readiness.mode === "supabase") {
      // Content-free staff alert + the registrant's own confirmation, sent after the response.
      const confirmation = {
        to: validation.data.email,
        withdrawalToken: result.withdrawalToken,
        contactMethod: validation.data.contactMethod,
      };
      const notify = () => Promise.all([sendOhipWaitlistAlert(), sendOhipWaitlistConfirmation(confirmation)]);
      try {
        after(notify);
      } catch {
        void notify();
      }
    }
    return respond({ ok: true, withdrawalToken: result.withdrawalToken || null, replay: result.replay });
  } catch {
    // Never log the submission: it contains personal information.
    console.error("ohip-waitlist: registration could not be stored");
    return respond({ error: `We could not save your registration. Your entries are still on the page; please try again or call ${CLINIC_CONTACT.phoneDisplay}.` }, 503);
  }
}
