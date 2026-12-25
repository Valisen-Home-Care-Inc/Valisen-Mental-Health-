"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WITHDRAWAL_TOKEN_PATTERN, type WithdrawScope } from "@/lib/ohipWaitlist";
import { CLINIC_CONTACT } from "@/lib/siteConfig";

type State =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "ready" }
  | { kind: "busy" }
  | { kind: "done"; scope: WithdrawScope }
  | { kind: "error"; message: string };

/**
 * The withdrawal token travels in the URL fragment, which browsers never send
 * to servers or in Referer headers. It is read here and posted once.
 */
export default function WithdrawPanel() {
  const [token, setToken] = useState("");
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const value = new URLSearchParams(window.location.hash.slice(1)).get("t") || "";
    setToken(value);
    setState(WITHDRAWAL_TOKEN_PATTERN.test(value) ? { kind: "ready" } : { kind: "missing" });
  }, []);

  async function withdraw(scope: WithdrawScope) {
    setState({ kind: "busy" });
    try {
      const response = await fetch("/api/ohip-waitlist/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, scope }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!response.ok || !body.ok) {
        setState({ kind: "error", message: body.error || "We could not process this change." });
        return;
      }
      if (scope === "all") history.replaceState(null, "", window.location.pathname);
      setState({ kind: "done", scope });
    } catch {
      setState({ kind: "error", message: `We could not reach the server. Please try again or call ${CLINIC_CONTACT.phoneDisplay}.` });
    }
  }

  const contact = (
    <p className="mt-6 text-[14px] leading-6 text-ink-secondary">
      Prefer to talk to someone? Call{" "}
      <a href={CLINIC_CONTACT.phoneHref} className="font-semibold text-teal-dark">{CLINIC_CONTACT.phoneDisplay}</a> or email{" "}
      <a href={CLINIC_CONTACT.emailHref} className="font-semibold text-teal-dark">{CLINIC_CONTACT.email}</a>.
    </p>
  );

  return (
    <div className="rounded-[24px] border border-black/[0.07] bg-white p-6 shadow-sm sm:p-8" aria-live="polite">
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-teal-dark">OHIP psychotherapy waitlist</p>
      <h1 className="mt-2 font-serif text-[32px] leading-tight text-ink">Manage your registration</h1>

      {state.kind === "loading" ? <p className="mt-4 text-ink-secondary">Loading…</p> : null}

      {state.kind === "missing" ? (
        <>
          <p className="mt-4 text-[15px] leading-7 text-ink-secondary">
            This page needs the private link you received after registering. If you no longer have it, contact us and
            we’ll make the change for you.
          </p>
          {contact}
        </>
      ) : null}

      {state.kind === "ready" || state.kind === "busy" ? (
        <>
          <p className="mt-4 text-[15px] leading-7 text-ink-secondary">Choose one. Each change takes effect right away.</p>
          <div className="mt-6 grid gap-4">
            <div className="rounded-2xl border border-black/10 p-5">
              <h2 className="text-[16px] font-semibold text-ink">Stop messages about private therapy</h2>
              <p className="mt-1.5 text-[14px] leading-6 text-ink-secondary">
                You stay on the OHIP waitlist. Your place and referral are not affected.
              </p>
              <button type="button" disabled={state.kind === "busy"} onClick={() => withdraw("private_options_contact")} className="btn-outline mt-4 min-h-12">
                Unsubscribe from private-therapy messages
              </button>
            </div>
            <div className="rounded-2xl border border-[#B4412B]/25 p-5">
              <h2 className="text-[16px] font-semibold text-ink">Leave the waitlist</h2>
              <p className="mt-1.5 text-[14px] leading-6 text-ink-secondary">
                Your contact details are deleted from the waitlist. You can register again later.
              </p>
              <button
                type="button"
                disabled={state.kind === "busy"}
                onClick={() => {
                  if (window.confirm("Leave the OHIP psychotherapy waitlist? This removes your registration.")) void withdraw("all");
                }}
                className="mt-4 inline-flex min-h-12 items-center rounded-pill border border-[#B4412B]/40 px-6 text-[14px] font-semibold text-[#8A2E1D] transition hover:bg-[#FBEAE6] disabled:opacity-60"
              >
                Leave the waitlist
              </button>
            </div>
          </div>
          {contact}
        </>
      ) : null}

      {state.kind === "done" ? (
        <>
          <p className="mt-4 text-[15px] leading-7 text-ink">
            {state.scope === "all"
              ? "You’ve left the waitlist and your contact details have been removed."
              : "Done. We won’t contact you about private therapy. You remain on the OHIP waitlist."}
          </p>
          <Link href="/ohip-psychotherapy" className="mt-6 inline-block font-semibold text-teal-dark">
            Back to OHIP psychotherapy
          </Link>
        </>
      ) : null}

      {state.kind === "error" ? (
        <>
          <p className="mt-4 rounded-xl bg-[#FBEAE6] px-4 py-3 text-[14px] font-medium text-[#8A2E1D]" role="alert">{state.message}</p>
          {contact}
        </>
      ) : null}
    </div>
  );
}
