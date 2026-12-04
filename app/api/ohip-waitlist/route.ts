import { NextRequest, NextResponse } from "next/server";
import { validateWaitlist, waitlistConsentVersion } from "@/lib/ohipWaitlist";
import { callSupabaseRpc } from "@/lib/server/supabaseServer";
import { hasJsonContentType, isSameOriginRequest, readBoundedJson } from "@/lib/server/httpRequestSecurity";
import { waitlistDigest, waitlistEnabled } from "@/lib/server/ohipWaitlist";
import { verifyTurnstile } from "@/lib/server/turnstile";
import { isRateLimited } from "@/lib/server/rateLimit";

const reply = (status: number, message: string) => NextResponse.json({ message }, { status, headers: { "Cache-Control": "private, no-store" } });
export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) return reply(403, "Please reload the clinic page.");
  if (!hasJsonContentType(request)) return reply(415, "Please use the waitlist form.");
  if (!waitlistEnabled()) return reply(503, "Online waitlist requests are currently unavailable. Please call Valisen.");
  const ip = request.headers.get("x-nf-client-connection-ip") || request.headers.get("cf-connecting-ip") || "unavailable";
  const bucket = waitlistDigest("rate", ip);
  if (isRateLimited("waitlist-" + bucket, 24, 600000)) return reply(429, "Please wait before trying again.");
  const body = await readBoundedJson(request, 4096);
  if (!body.ok) return reply(body.reason === "too_large" ? 413 : 400, "Please check the form and try again.");
  const entry = validateWaitlist(body.value);
  const form = body.value as Record<string, unknown> | null;
  if (!entry || typeof form?.requestId !== "string" || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(form.requestId)) return reply(400, "Check your contact details and consent.");
  const challenge = await verifyTurnstile(request, form.token, "ohip_waitlist", form.requestId);
  if (!challenge.ok) return reply(challenge.reason === "invalid" ? 400 : 503, "The security check could not be completed. Please retry.");
  try {
    const result = await callSupabaseRpc<string>("submit_ohip_waitlist", { p_entry: entry, p_version: waitlistConsentVersion, p_bucket: bucket });
    if (result === "limited") return reply(429, "Please wait before trying again.");
    if (result !== "received") throw new Error("Unexpected response");
    return reply(200, "Request received. If you have already joined using these details, your existing request is kept. Please call the clinic to change your details or withdraw.");
  } catch {
    return reply(503, "We could not confirm receipt. Your details remain in this form so you can retry.");
  }
}
