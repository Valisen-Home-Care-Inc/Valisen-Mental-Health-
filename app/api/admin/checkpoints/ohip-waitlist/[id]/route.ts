import { NextRequest, NextResponse } from "next/server";
import { isUuid } from "@/lib/checkpoints/growthAdminContract";
import { isWaitlistStage, type WaitlistStage } from "@/lib/ohipWaitlist";
import { isCheckpointAdminMutationRequest, requireCheckpointAdminApi } from "@/lib/server/checkpointAdminAuth";
import { hasJsonContentType, readBoundedJson } from "@/lib/server/httpRequestSecurity";
import {
  WaitlistStoreError,
  deleteTestWaitlistEntry,
  ohipWaitlistReadiness,
  removeWaitlistEntry,
  updateWaitlistEntry,
  type WaitlistMode,
} from "@/lib/server/ohipWaitlistStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

const json = (body: Record<string, unknown>, status: number) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store, max-age=0" } });

function failure(error: unknown) {
  if (error instanceof WaitlistStoreError && error.code === "not_migrated") {
    return json({ error: "Waitlist editing needs the 2026-12-08 database update. See docs/OHIP_WAITLIST.md." }, 503);
  }
  return json({ error: "The waitlist could not be updated. Try again shortly." }, 503);
}

/** Shared guard for every staff mutation: session, same-origin, valid id, waitlist enabled. */
type Guarded = { ok: false; response: NextResponse } | { ok: true; id: string; mode: WaitlistMode };

async function guard(request: NextRequest, params: RouteContext["params"]): Promise<Guarded> {
  const unauthorized = requireCheckpointAdminApi(request);
  if (unauthorized) return { ok: false, response: unauthorized };
  if (!isCheckpointAdminMutationRequest(request)) {
    return { ok: false, response: json({ error: "Request origin could not be verified." }, 403) };
  }
  const { id } = await params;
  if (!isUuid(id)) return { ok: false, response: json({ error: "Unknown waitlist entry." }, 404) };
  const readiness = ohipWaitlistReadiness();
  if (!readiness.enabled) return { ok: false, response: json({ error: "The waitlist is not enabled." }, 503) };
  return { ok: true, id, mode: readiness.mode };
}

/**
 * PATCH { action: "update", stage?, isTest? } changes the workflow stage or test label.
 * PATCH { action: "remove" } removes the person (identifiers deleted, consent withdrawal logged).
 */
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const checked = await guard(request, params);
  if (!checked.ok) return checked.response;
  if (!hasJsonContentType(request)) return json({ error: "Content-Type must be application/json." }, 415);
  const body = await readBoundedJson(request, 1_024);
  if (!body.ok || !body.value || typeof body.value !== "object" || Array.isArray(body.value)) {
    return json({ error: "Invalid waitlist update." }, body.ok ? 400 : body.reason === "too_large" ? 413 : 400);
  }
  const input = body.value as Record<string, unknown>;

  try {
    if (input.action === "remove") {
      const result = await removeWaitlistEntry(checked.id, checked.mode);
      return result === "removed" ? json({ ok: true }, 200) : json({ error: "This entry is no longer active." }, 404);
    }
    if (input.action === "update") {
      const change: { stage?: WaitlistStage; isTest?: boolean } = {};
      if (input.stage !== undefined) {
        if (!isWaitlistStage(input.stage)) return json({ error: "Unknown stage." }, 400);
        change.stage = input.stage;
      }
      if (input.isTest !== undefined) {
        if (typeof input.isTest !== "boolean") return json({ error: "Invalid test label." }, 400);
        change.isTest = input.isTest;
      }
      if (change.stage === undefined && change.isTest === undefined) return json({ error: "Nothing to update." }, 400);
      const result = await updateWaitlistEntry(checked.id, change, checked.mode);
      return result === "updated" ? json({ ok: true }, 200) : json({ error: "Unknown waitlist entry." }, 404);
    }
    return json({ error: "Unknown action." }, 400);
  } catch (error) {
    return failure(error);
  }
}

/** DELETE permanently removes an entry, only when it is labelled as a test. */
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const checked = await guard(request, params);
  if (!checked.ok) return checked.response;
  try {
    const result = await deleteTestWaitlistEntry(checked.id, checked.mode);
    return result === "deleted"
      ? json({ ok: true }, 200)
      : json({ error: "Only entries labelled as tests can be deleted." }, 404);
  } catch (error) {
    return failure(error);
  }
}
