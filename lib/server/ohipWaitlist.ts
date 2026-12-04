import { createHmac } from "node:crypto";
import { isCheckpointDatabaseConfigured } from "./supabaseServer";
export function waitlistEnabled() {
  return process.env.OHIP_WAITLIST_ENABLED === "true" && isCheckpointDatabaseConfigured() &&
    Boolean(process.env.OHIP_WAITLIST_SECRET && process.env.OHIP_WAITLIST_SECRET.length >= 32 &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY);
}
export function waitlistDigest(kind: string, value: string) {
  const key = process.env.OHIP_WAITLIST_SECRET;
  if (!key || key.length < 32) throw new Error("Waitlist configuration unavailable");
  return createHmac("sha256", key).update(kind).update("\0").update(value).digest("hex");
}
