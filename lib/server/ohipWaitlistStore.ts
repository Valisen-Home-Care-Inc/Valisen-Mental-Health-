import {
  createCipheriv,
  createDecipheriv,
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  randomUUID,
} from "node:crypto";
import {
  OHIP_REQUIRED_CONSENT,
  PRIVATE_OPTIONS_CONSENT_KEY,
  isWaitlistStage,
  type OhipWaitlistFields,
  type WaitlistStage,
  type WithdrawScope,
} from "@/lib/ohipWaitlist";
import { SupabaseServerError, callSupabaseRpc, isCheckpointDatabaseConfigured } from "@/lib/server/supabaseServer";

/**
 * OHIP waitlist storage.
 *
 * - Personal fields are encrypted in the application (AES-256-GCM) before they
 *   leave the server, in addition to the database provider's at-rest
 *   encryption. The database only ever sees ciphertext.
 * - Email lookups use an HMAC blind index, so staff can spot duplicates without
 *   storing a searchable plaintext address.
 * - Withdrawal uses a random token shown once to the registrant; only its
 *   SHA-256 hash is stored.
 * - Nothing in this module logs personal information.
 *
 * Real submissions stay disabled unless OHIP_WAITLIST_ENABLED=true and the
 * key and database are configured. See docs/OHIP_WAITLIST.md.
 */

export type WaitlistMode = "supabase" | "memory";

export type WaitlistReadiness =
  | { enabled: true; mode: WaitlistMode }
  | { enabled: false; missing: string[] };

const ENCRYPTION_VERSION = "v1";

export function ohipWaitlistReadiness(): WaitlistReadiness {
  const missing: string[] = [];
  if (process.env.OHIP_WAITLIST_ENABLED !== "true") missing.push("OHIP_WAITLIST_ENABLED");
  if (!masterKey()) missing.push("OHIP_WAITLIST_ENCRYPTION_KEY");
  const wantsMemory =
    process.env.OHIP_WAITLIST_STORE === "memory" && process.env.NODE_ENV !== "production";
  if (!wantsMemory && !isCheckpointDatabaseConfigured()) missing.push("SUPABASE_URL/SUPABASE_SECRET_KEY");
  if (process.env.NODE_ENV === "production" && !process.env.TURNSTILE_SECRET_KEY) {
    missing.push("TURNSTILE_SECRET_KEY");
  }
  return missing.length
    ? { enabled: false, missing }
    : { enabled: true, mode: wantsMemory ? "memory" : "supabase" };
}

function masterKey(): Buffer | null {
  const raw = process.env.OHIP_WAITLIST_ENCRYPTION_KEY?.trim();
  if (!raw) return null;
  try {
    const key = Buffer.from(raw, "base64");
    return key.length === 32 ? key : null;
  } catch {
    return null;
  }
}

function derivedKey(purpose: "encryption" | "email-index"): Buffer {
  const key = masterKey();
  if (!key) throw new WaitlistStoreError("not_configured");
  return Buffer.from(hkdfSync("sha256", key, Buffer.alloc(0), `valisen-ohip-waitlist:${purpose}`, 32));
}

export class WaitlistStoreError extends Error {
  constructor(public readonly code: "not_configured" | "unavailable" | "not_found" | "not_migrated") {
    super(code);
    this.name = "WaitlistStoreError";
  }
}

export function encryptField(plaintext: string, registrationId: string, field: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", derivedKey("encryption"), iv);
  cipher.setAAD(Buffer.from(`${registrationId}:${field}`));
  const body = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return [ENCRYPTION_VERSION, iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), body.toString("base64url")].join(".");
}

export function decryptField(payload: string, registrationId: string, field: string): string {
  const [version, iv, tag, body] = payload.split(".");
  if (version !== ENCRYPTION_VERSION || !iv || !tag || body === undefined) throw new Error("Unsupported ciphertext");
  const decipher = createDecipheriv("aes-256-gcm", derivedKey("encryption"), Buffer.from(iv, "base64url"));
  decipher.setAAD(Buffer.from(`${registrationId}:${field}`));
  decipher.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(body, "base64url")), decipher.final()]).toString("utf8");
}

export function emailBlindIndex(email: string): string {
  return createHmac("sha256", derivedKey("email-index")).update(email.trim().toLowerCase()).digest("hex");
}

export const sha256Hex = (value: string) => createHash("sha256").update(value).digest("hex");

type ConsentEvent = {
  consent_key: string;
  decision: "granted" | "declined" | "withdrawn";
  wording_version: string;
  wording_sha256: string;
};

export type StoredRegistration = {
  id: string;
  submission_id: string;
  created_at: string;
  status: "active" | "withdrawn";
  full_name_enc: string | null;
  email_enc: string | null;
  phone_enc: string | null;
  email_index: string | null;
  contact_method: string;
  referral_status: string;
  private_options_contact: boolean;
  withdrawal_token_hash: string;
  withdrawn_at: string | null;
  /** Added by migration 20261208000000; absent on rows read before it is applied. */
  stage?: string | null;
  is_test?: boolean | null;
  updated_at?: string | null;
  consent_events: Array<ConsentEvent & { recorded_at: string }>;
};

/* ── Development-only memory store (never used in production) ─────────── */

type MemoryState = { registrations: Map<string, StoredRegistration> };
const globalStore = globalThis as typeof globalThis & { __ohipWaitlistMemory?: MemoryState };
function memory(): MemoryState {
  globalStore.__ohipWaitlistMemory ??= { registrations: new Map() };
  return globalStore.__ohipWaitlistMemory;
}
export function resetOhipWaitlistMemory() {
  globalStore.__ohipWaitlistMemory = undefined;
}

/* ── Operations ──────────────────────────────────────────────────────── */

export async function registerOnWaitlist(
  fields: OhipWaitlistFields,
  submissionId: string,
  mode: WaitlistMode,
): Promise<{ withdrawalToken: string; replay: boolean }> {
  const id = randomUUID();
  const withdrawalToken = randomBytes(32).toString("base64url");
  const consentEvents: ConsentEvent[] = [
    {
      consent_key: OHIP_REQUIRED_CONSENT.key,
      decision: "granted",
      wording_version: OHIP_REQUIRED_CONSENT.version,
      wording_sha256: sha256Hex(OHIP_REQUIRED_CONSENT.text),
    },
    {
      // Same checkbox and wording: the combined consent also covers private-services messages.
      consent_key: PRIVATE_OPTIONS_CONSENT_KEY,
      decision: "granted",
      wording_version: OHIP_REQUIRED_CONSENT.version,
      wording_sha256: sha256Hex(OHIP_REQUIRED_CONSENT.text),
    },
  ];
  const record = {
    p_id: id,
    p_submission_id: submissionId,
    p_full_name_enc: encryptField(fields.fullName, id, "full_name"),
    p_email_enc: encryptField(fields.email, id, "email"),
    p_phone_enc: encryptField(fields.phone, id, "phone"),
    p_email_index: emailBlindIndex(fields.email),
    p_contact_method: fields.contactMethod,
    p_referral_status: fields.referralStatus,
    p_private_options_contact: true,
    p_withdrawal_token_hash: sha256Hex(withdrawalToken),
    p_consent_events: consentEvents,
  };

  if (mode === "memory") {
    const state = memory();
    if ([...state.registrations.values()].some((row) => row.submission_id === submissionId)) {
      return { withdrawalToken: "", replay: true };
    }
    const now = new Date().toISOString();
    state.registrations.set(id, {
      id,
      submission_id: submissionId,
      created_at: now,
      status: "active",
      full_name_enc: record.p_full_name_enc,
      email_enc: record.p_email_enc,
      phone_enc: record.p_phone_enc,
      email_index: record.p_email_index,
      contact_method: record.p_contact_method,
      referral_status: record.p_referral_status,
      private_options_contact: record.p_private_options_contact,
      withdrawal_token_hash: record.p_withdrawal_token_hash,
      withdrawn_at: null,
      consent_events: consentEvents.map((event) => ({ ...event, recorded_at: now })),
    });
    return { withdrawalToken, replay: false };
  }

  try {
    const result = await callSupabaseRpc<{ status: "created" | "replay" }>("ohip_waitlist_register", record);
    return result?.status === "replay" ? { withdrawalToken: "", replay: true } : { withdrawalToken, replay: false };
  } catch {
    throw new WaitlistStoreError("unavailable");
  }
}

export async function withdrawFromWaitlist(
  token: string,
  scope: WithdrawScope,
  mode: WaitlistMode,
): Promise<"withdrawn" | "not_found"> {
  const tokenHash = sha256Hex(token);
  const events: ConsentEvent[] = [
    {
      consent_key: PRIVATE_OPTIONS_CONSENT_KEY,
      decision: "withdrawn",
      wording_version: OHIP_REQUIRED_CONSENT.version,
      wording_sha256: sha256Hex(OHIP_REQUIRED_CONSENT.text),
    },
    ...(scope === "all"
      ? [
          {
            consent_key: OHIP_REQUIRED_CONSENT.key,
            decision: "withdrawn" as const,
            wording_version: OHIP_REQUIRED_CONSENT.version,
            wording_sha256: sha256Hex(OHIP_REQUIRED_CONSENT.text),
          },
        ]
      : []),
  ];

  if (mode === "memory") {
    const row = [...memory().registrations.values()].find(
      (candidate) => candidate.withdrawal_token_hash === tokenHash && candidate.status === "active",
    );
    if (!row) return "not_found";
    const now = new Date().toISOString();
    row.private_options_contact = false;
    row.consent_events.push(...events.map((event) => ({ ...event, recorded_at: now })));
    if (scope === "all") {
      Object.assign(row, {
        status: "withdrawn",
        withdrawn_at: now,
        full_name_enc: null,
        email_enc: null,
        phone_enc: null,
        email_index: null,
      });
    }
    return "withdrawn";
  }

  try {
    const result = await callSupabaseRpc<{ status: "withdrawn" | "not_found" }>("ohip_waitlist_withdraw", {
      p_withdrawal_token_hash: tokenHash,
      p_scope: scope,
      p_consent_events: events,
    });
    return result?.status === "withdrawn" ? "withdrawn" : "not_found";
  } catch {
    throw new WaitlistStoreError("unavailable");
  }
}

export type WaitlistAdminRow = {
  id: string;
  createdAt: string;
  status: "active" | "withdrawn";
  fullName: string;
  email: string;
  phone: string;
  contactMethod: string;
  referralStatus: string;
  privateOptionsContact: boolean;
  possibleDuplicate: boolean;
  stage: WaitlistStage;
  isTest: boolean;
};

/** Staff-only read. Decryption happens server-side for authenticated admins. */
export async function listWaitlistForAdmin(mode: WaitlistMode): Promise<WaitlistAdminRow[]> {
  let rows: StoredRegistration[];
  if (mode === "memory") {
    rows = [...memory().registrations.values()];
  } else {
    try {
      rows = (await callSupabaseRpc<StoredRegistration[]>("ohip_waitlist_admin_list", {})) ?? [];
    } catch {
      throw new WaitlistStoreError("unavailable");
    }
  }
  const seen = new Map<string, number>();
  for (const row of rows) {
    if (row.email_index && !row.is_test) seen.set(row.email_index, (seen.get(row.email_index) ?? 0) + 1);
  }
  const read = (value: string | null, row: StoredRegistration, field: string) => {
    if (!value) return "—";
    try {
      return decryptField(value, row.id, field);
    } catch {
      return "[unreadable]";
    }
  };
  return rows
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      status: row.status,
      fullName: read(row.full_name_enc, row, "full_name"),
      email: read(row.email_enc, row, "email"),
      phone: read(row.phone_enc, row, "phone"),
      contactMethod: row.contact_method,
      referralStatus: row.referral_status,
      privateOptionsContact: row.private_options_contact,
      possibleDuplicate: Boolean(!row.is_test && row.email_index && (seen.get(row.email_index) ?? 0) > 1),
      stage: isWaitlistStage(row.stage) ? row.stage : "new",
      isTest: row.is_test === true,
    }));
}

/* ── Staff actions (authenticated admin API only) ────────────────────── */

/** PostgREST answers 404 when an RPC does not exist yet (migration not applied). */
function rpcError(error: unknown): WaitlistStoreError {
  return new WaitlistStoreError(
    error instanceof SupabaseServerError && error.upstreamStatus === 404 ? "not_migrated" : "unavailable",
  );
}

export async function updateWaitlistEntry(
  id: string,
  change: { stage?: WaitlistStage; isTest?: boolean },
  mode: WaitlistMode,
): Promise<"updated" | "not_found"> {
  if (mode === "memory") {
    const row = memory().registrations.get(id);
    if (!row) return "not_found";
    if (change.stage) row.stage = change.stage;
    if (typeof change.isTest === "boolean") row.is_test = change.isTest;
    row.updated_at = new Date().toISOString();
    return "updated";
  }
  try {
    const result = await callSupabaseRpc<{ status: "updated" | "not_found" }>("ohip_waitlist_admin_update", {
      p_id: id,
      p_stage: change.stage ?? null,
      p_is_test: typeof change.isTest === "boolean" ? change.isTest : null,
    });
    return result?.status === "updated" ? "updated" : "not_found";
  } catch (error) {
    throw rpcError(error);
  }
}

/** Staff removal on the person's request: identifiers deleted, consent withdrawal logged. */
export async function removeWaitlistEntry(id: string, mode: WaitlistMode): Promise<"removed" | "not_found"> {
  const events: ConsentEvent[] = [PRIVATE_OPTIONS_CONSENT_KEY, OHIP_REQUIRED_CONSENT.key].map((key) => ({
    consent_key: key,
    decision: "withdrawn",
    wording_version: OHIP_REQUIRED_CONSENT.version,
    wording_sha256: sha256Hex(OHIP_REQUIRED_CONSENT.text),
  }));
  if (mode === "memory") {
    const row = memory().registrations.get(id);
    if (!row || row.status !== "active") return "not_found";
    const now = new Date().toISOString();
    row.consent_events.push(...events.map((event) => ({ ...event, recorded_at: now })));
    Object.assign(row, {
      status: "withdrawn",
      withdrawn_at: now,
      updated_at: now,
      private_options_contact: false,
      full_name_enc: null,
      email_enc: null,
      phone_enc: null,
      email_index: null,
    });
    return "removed";
  }
  try {
    const result = await callSupabaseRpc<{ status: "removed" | "not_found" }>("ohip_waitlist_admin_remove", {
      p_id: id,
      p_consent_events: events,
    });
    return result?.status === "removed" ? "removed" : "not_found";
  } catch (error) {
    throw rpcError(error);
  }
}

/** Permanently deletes an entry, only when it is labelled as a test. */
export async function deleteTestWaitlistEntry(id: string, mode: WaitlistMode): Promise<"deleted" | "not_found"> {
  if (mode === "memory") {
    const registrations = memory().registrations;
    if (!registrations.get(id)?.is_test) return "not_found";
    registrations.delete(id);
    return "deleted";
  }
  try {
    const result = await callSupabaseRpc<{ status: "deleted" | "not_found" }>("ohip_waitlist_admin_delete_test", { p_id: id });
    return result?.status === "deleted" ? "deleted" : "not_found";
  } catch (error) {
    throw rpcError(error);
  }
}
