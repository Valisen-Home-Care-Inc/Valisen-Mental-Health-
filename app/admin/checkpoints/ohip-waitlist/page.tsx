import { CONTACT_METHODS, REFERRAL_STATUSES } from "@/lib/ohipWaitlist";
import { requireCheckpointAdminPage } from "@/lib/server/checkpointAdminAuth";
import { listWaitlistForAdmin, ohipWaitlistReadiness, type WaitlistAdminRow } from "@/lib/server/ohipWaitlistStore";

export const dynamic = "force-dynamic";

const label = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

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
  const active = rows.filter((row) => row.status === "active");

  return (
    <div className="mx-auto max-w-[1200px] px-5 py-8">
      <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-[#192725]">OHIP psychotherapy waitlist</h1>
      <p className="mt-1 text-[13px] text-[#667471]">
        Registered in order of sign-up. Contact details are decrypted only for this authenticated view. Do not copy them into email or spreadsheets.
      </p>
      {!readiness.enabled ? (
        <p className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-[14px] text-amber-900">
          Online registration is disabled. Missing configuration: {readiness.missing.join(", ")}. See docs/OHIP_WAITLIST.md.
        </p>
      ) : null}
      {error ? <p className="mt-6 rounded-xl bg-red-50 p-4 text-[14px] text-red-800">{error}</p> : null}
      {readiness.enabled && !error ? (
        <>
          <p className="mt-6 text-[14px] text-[#192725]">
            <strong>{active.length}</strong> active · {rows.length - active.length} withdrawn ·{" "}
            {active.filter((row) => row.privateOptionsContact).length} agreed to private-option contact
          </p>
          <div className="mt-4 overflow-x-auto rounded-[16px] border border-black/[0.07] bg-white">
            <table className="w-full min-w-[900px] text-left text-[13px]">
              <thead className="bg-[#F6F7F5] text-[11px] uppercase tracking-[0.1em] text-[#667471]">
                <tr>
                  {["Registered", "Name", "Email", "Phone", "Contact by", "Referral status", "Private-option contact", "Status"].map((heading) => (
                    <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {rows.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-6 text-[#667471]">No registrations yet.</td></tr>
                ) : rows.map((row) => (
                  <tr key={row.id} className={row.status === "withdrawn" ? "text-[#98a19f]" : "text-[#192725]"}>
                    <td className="px-4 py-3 tabular-nums">{formatDate(row.createdAt)}</td>
                    <td className="px-4 py-3 font-medium">{row.fullName}{row.possibleDuplicate ? <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">possible duplicate</span> : null}</td>
                    <td className="px-4 py-3">{row.email}</td>
                    <td className="px-4 py-3 tabular-nums">{row.phone}</td>
                    <td className="px-4 py-3">{label(CONTACT_METHODS, row.contactMethod)}</td>
                    <td className="px-4 py-3">{label(REFERRAL_STATUSES, row.referralStatus)}</td>
                    <td className="px-4 py-3">{row.privateOptionsContact ? "Yes" : "No"}</td>
                    <td className="px-4 py-3 capitalize">{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}
