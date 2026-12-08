import OhipWaitlistManager from "@/components/admin/OhipWaitlistManager";
import { requireCheckpointAdminPage } from "@/lib/server/checkpointAdminAuth";
import { listWaitlistForAdmin, ohipWaitlistReadiness, type WaitlistAdminRow } from "@/lib/server/ohipWaitlistStore";

export const dynamic = "force-dynamic";

export default async function OhipWaitlistAdminPage() {
  await requireCheckpointAdminPage("/admin/checkpoints/ohip-waitlist");
  const readiness = ohipWaitlistReadiness();
  let rows: WaitlistAdminRow[] = [];
  let error: string | null = null;
  if (readiness.enabled) {
    try {
      rows = await listWaitlistForAdmin(readiness.mode);
    } catch {
      error = "The waitlist could not be loaded. Try again shortly.";
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-8">
      <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-[#192725]">OHIP psychotherapy waitlist</h1>
      <p className="mt-1 text-[13px] text-[#667471]">
        Registered in order of sign-up. Update each person’s stage as you work the list, and label test sign-ups so they don’t count. Contact details are decrypted only for this authenticated view; do not copy them into email or spreadsheets.
      </p>
      {!readiness.enabled ? (
        <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-[14px] text-amber-900">
          Online registration is disabled. Missing configuration: {readiness.missing.join(", ")}. See docs/OHIP_WAITLIST.md.
        </p>
      ) : null}
      {error ? <p className="mt-6 rounded-xl bg-red-50 p-4 text-[14px] text-red-800">{error}</p> : null}
      {readiness.enabled && !error ? <OhipWaitlistManager initialRows={rows} /> : null}
    </div>
  );
}
