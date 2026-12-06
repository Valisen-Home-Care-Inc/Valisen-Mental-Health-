import { NextRequest, NextResponse } from "next/server";
import { WITHDRAW_SCOPES, WITHDRAWAL_TOKEN_PATTERN, type WithdrawScope } from "@/lib/ohipWaitlist";
import { hasJsonContentType, isSameOriginRequest, readBoundedJson } from "@/lib/server/httpRequestSecurity";
import { ohipWaitlistReadiness, withdrawFromWaitlist } from "@/lib/server/ohipWaitlistStore";
import { isRateLimited } from "@/lib/server/rateLimit";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const respond = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" },
  });

export async function POST(request: NextRequest) {
  const readiness = ohipWaitlistReadiness();
  if (!readiness.enabled) {
    return respond({ error: `Online changes are unavailable. Please call ${CLINIC_CONTACT.phoneDisplay} or email ${CLINIC_CONTACT.email}.` }, 503);
  }
  if (!isSameOriginRequest(request)) return respond({ error: "Invalid request origin." }, 403);
  if (!hasJsonContentType(request)) return respond({ error: "A JSON request is required." }, 415);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(`ohip-withdraw:${ip}`, 10, 600_000)) {
    return respond({ error: "Too many attempts. Please wait a few minutes and try again." }, 429);
  }
  const body = await readBoundedJson(request, 1_000);
  const input = body.ok && body.value && typeof body.value === "object" ? (body.value as Record<string, unknown>) : {};
  const token = typeof input.token === "string" ? input.token : "";
  const scope = input.scope as WithdrawScope;
  if (!WITHDRAWAL_TOKEN_PATTERN.test(token) || !WITHDRAW_SCOPES.includes(scope)) {
    return respond({ error: "This withdrawal link is not valid." }, 400);
  }
  try {
    const outcome = await withdrawFromWaitlist(token, scope, readiness.mode);
    if (outcome === "not_found") {
      return respond({ error: `This link has already been used or is no longer active. Contact us at ${CLINIC_CONTACT.phoneDisplay} if you need help.` }, 404);
    }
    return respond({ ok: true, scope });
  } catch {
    console.error("ohip-waitlist: withdrawal could not be stored");
    return respond({ error: `We could not process this change. Please try again or call ${CLINIC_CONTACT.phoneDisplay}.` }, 503);
  }
}
