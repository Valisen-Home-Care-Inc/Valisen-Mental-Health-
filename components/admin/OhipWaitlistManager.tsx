"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CONTACT_METHODS, REFERRAL_STATUSES, WAITLIST_STAGES, type WaitlistStage } from "@/lib/ohipWaitlist";
import type { WaitlistAdminRow } from "@/lib/server/ohipWaitlistStore";

type View = "waitlist" | "tests" | "removed";

const label = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((option) => option.value === value)?.label ?? value;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );

const STAGE_TONE: Record<WaitlistStage, string> = {
  new: "border-sky-200 bg-sky-50 text-sky-900",
  contacted: "border-amber-200 bg-amber-50 text-amber-900",
  referral_received: "border-violet-200 bg-violet-50 text-violet-900",
  booked: "border-emerald-200 bg-emerald-50 text-emerald-900",
  closed: "border-slate-200 bg-slate-100 text-slate-700",
};

export default function OhipWaitlistManager({ initialRows }: { initialRows: WaitlistAdminRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [view, setView] = useState<View>("waitlist");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);

  // router.refresh() re-reads the server list; adopt it so counts and duplicate flags stay exact.
  useEffect(() => setRows(initialRows), [initialRows]);

  const groups = useMemo(
    () => ({
      waitlist: rows.filter((row) => !row.isTest && row.status === "active"),
      tests: rows.filter((row) => row.isTest),
      removed: rows.filter((row) => !row.isTest && row.status === "withdrawn"),
    }),
    [rows],
  );
  const visible = groups[view];
  const stageCounts = WAITLIST_STAGES.map((stage) => ({
    ...stage,
    count: groups.waitlist.filter((row) => row.stage === stage.value).length,
  }));

  async function send(id: string, init: RequestInit, apply: (current: WaitlistAdminRow[]) => WaitlistAdminRow[], done: string) {
    setBusy(id);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/checkpoints/ohip-waitlist/${id}`, {
        ...init,
        headers: init.body ? { "Content-Type": "application/json" } : undefined,
        credentials: "same-origin",
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setMessage({ tone: "error", text: body.error || "The change could not be saved." });
        return;
      }
      setRows(apply);
      setMessage({ tone: "ok", text: done });
      router.refresh();
    } catch {
      setMessage({ tone: "error", text: "Could not reach the server. Check your connection and try again." });
    } finally {
      setBusy(null);
    }
  }

  const setStage = (row: WaitlistAdminRow, stage: WaitlistStage) =>
    send(
      row.id,
      { method: "PATCH", body: JSON.stringify({ action: "update", stage }) },
      (current) => current.map((item) => (item.id === row.id ? { ...item, stage } : item)),
      `Stage updated to “${label(WAITLIST_STAGES, stage)}”.`,
    );

  const setTest = (row: WaitlistAdminRow, isTest: boolean) =>
    send(
      row.id,
      { method: "PATCH", body: JSON.stringify({ action: "update", isTest }) },
      (current) => current.map((item) => (item.id === row.id ? { ...item, isTest } : item)),
      isTest ? "Marked as a test. It no longer counts toward the waitlist." : "Moved back to the real waitlist.",
    );

  const remove = (row: WaitlistAdminRow) => {
    if (
      !window.confirm(
        `Remove ${row.fullName} from the waitlist?\n\nTheir name, email and phone number will be permanently deleted. Use this when the person asks to leave.`,
      )
    ) {
      return;
    }
    void send(
      row.id,
      { method: "PATCH", body: JSON.stringify({ action: "remove" }) },
      (current) =>
        current.map((item) =>
          item.id === row.id
            ? { ...item, status: "withdrawn", fullName: "—", email: "—", phone: "—", privateOptionsContact: false }
            : item,
        ),
      "Removed from the waitlist. Contact details were deleted.",
    );
  };

  const deleteTest = (row: WaitlistAdminRow) => {
    if (!window.confirm(`Permanently delete the test entry “${row.fullName}”? This cannot be undone.`)) return;
    void send(row.id, { method: "DELETE" }, (current) => current.filter((item) => item.id !== row.id), "Test entry deleted.");
  };

  const tabs: { id: View; label: string; count: number }[] = [
    { id: "waitlist", label: "Waitlist", count: groups.waitlist.length },
    { id: "tests", label: "Test entries", count: groups.tests.length },
    { id: "removed", label: "Removed", count: groups.removed.length },
  ];

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-2 text-[13px]">
        <span className="mr-1 text-[#192725]">
          <strong>{groups.waitlist.length}</strong> on the waitlist ·{" "}
          {groups.waitlist.filter((row) => row.privateOptionsContact).length} agreed to private-option contact
        </span>
        {stageCounts.map((stage) => (
          <span key={stage.value} className={`rounded-full border px-2.5 py-0.5 text-[12px] ${STAGE_TONE[stage.value]}`}>
            {stage.label}: {stage.count}
          </span>
        ))}
      </div>

      <div role="tablist" aria-label="Waitlist views" className="mt-5 flex gap-1 border-b border-black/[0.08]">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={view === tab.id}
            onClick={() => setView(tab.id)}
            className={`-mb-px min-h-10 border-b-2 px-4 text-[13.5px] font-semibold transition ${
              view === tab.id ? "border-[#1E6B6B] text-[#1E6B6B]" : "border-transparent text-[#667471] hover:text-[#192725]"
            }`}
          >
            {tab.label} <span className="ml-1 rounded-full bg-black/[0.05] px-2 py-0.5 text-[11.5px]">{tab.count}</span>
          </button>
        ))}
      </div>

      {message ? (
        <p
          role={message.tone === "error" ? "alert" : "status"}
          className={`mt-4 rounded-xl px-4 py-3 text-[13.5px] ${
            message.tone === "error" ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-900"
          }`}
        >
          {message.text}
        </p>
      ) : null}

      {view === "tests" ? (
        <p className="mt-4 text-[13px] text-[#667471]">
          Test entries are excluded from the waitlist and its counts. Delete them when you no longer need them.
        </p>
      ) : null}

      <div className="mt-4 overflow-x-auto rounded-[16px] border border-black/[0.07] bg-white">
        <table className="w-full min-w-[1240px] text-left text-[13px]">
          <thead className="bg-[#F6F7F5] text-[11px] uppercase tracking-[0.1em] text-[#667471]">
            <tr>
              {["Registered", "Name", "Email", "Phone", "Contact by", "Referral status", "Private-option contact", "Stage", "Actions"].map(
                (heading) => (
                  <th key={heading} className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-black/[0.06]">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-[#667471]">
                  {view === "waitlist" ? "No one on the waitlist yet." : view === "tests" ? "No test entries." : "No removed entries."}
                </td>
              </tr>
            ) : (
              visible.map((row) => {
                const active = row.status === "active";
                const disabled = busy === row.id;
                return (
                  <tr key={row.id} className={`${active ? "text-[#192725]" : "text-[#98a19f]"} ${disabled ? "opacity-60" : ""}`}>
                    <td className="min-w-[120px] px-4 py-3 tabular-nums">{formatDate(row.createdAt)}</td>
                    <td className="px-4 py-3 font-medium">
                      {row.fullName}
                      {row.isTest ? (
                        <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-700">Test</span>
                      ) : null}
                      {row.possibleDuplicate && !row.isTest ? (
                        <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">possible duplicate</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">{row.email}</td>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums">{row.phone}</td>
                    <td className="px-4 py-3">{label(CONTACT_METHODS, row.contactMethod)}</td>
                    <td className="min-w-[190px] px-4 py-3">{label(REFERRAL_STATUSES, row.referralStatus)}</td>
                    <td className="px-4 py-3">{row.privateOptionsContact ? "Yes" : "No"}</td>
                    <td className="px-4 py-3">
                      {active ? (
                        <select
                          aria-label={`Stage for ${row.fullName}`}
                          value={row.stage}
                          disabled={disabled}
                          onChange={(event) => void setStage(row, event.target.value as WaitlistStage)}
                          className={`min-h-9 rounded-lg border px-2 text-[12.5px] font-semibold ${STAGE_TONE[row.stage]}`}
                        >
                          {WAITLIST_STAGES.map((stage) => (
                            <option key={stage.value} value={stage.value}>
                              {stage.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[12.5px]">Removed</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => void setTest(row, !row.isTest)}
                          className="min-h-9 whitespace-nowrap rounded-lg border border-black/15 px-2.5 text-[12px] font-semibold text-[#192725] hover:bg-black/[0.04] disabled:cursor-not-allowed"
                        >
                          {row.isTest ? "Not a test" : "Mark as test"}
                        </button>
                        {active && !row.isTest ? (
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => remove(row)}
                            className="min-h-9 whitespace-nowrap rounded-lg border border-red-200 px-2.5 text-[12px] font-semibold text-red-800 hover:bg-red-50 disabled:cursor-not-allowed"
                          >
                            Remove
                          </button>
                        ) : null}
                        {row.isTest ? (
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => deleteTest(row)}
                            className="min-h-9 whitespace-nowrap rounded-lg border border-red-200 px-2.5 text-[12px] font-semibold text-red-800 hover:bg-red-50 disabled:cursor-not-allowed"
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
