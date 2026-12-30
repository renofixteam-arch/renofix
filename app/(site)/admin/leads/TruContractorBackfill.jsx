"use client";

import { useEffect, useState } from "react";

const DONE_KEY = "rf_tc_backfill_done";

// One-time button: sends leads saved before the TruContractor integration went
// live to TruContractor's Website leads. New leads are sent automatically.
export default function TruContractorBackfill() {
  const [total, setTotal] = useState(null);
  const [before, setBefore] = useState("");
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [progress, setProgress] = useState({ sent: 0, failed: 0, done: 0 });
  const [error, setError] = useState("");
  const [doneEarlier, setDoneEarlier] = useState(false);

  useEffect(() => {
    try { setDoneEarlier(Boolean(localStorage.getItem(DONE_KEY))); } catch {}
    fetch("/api/admin/leads/trucontractor")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else { setTotal(d.total); setBefore(d.before); }
      })
      .catch(() => setError("Could not count old leads."));
  }, []);

  async function run() {
    if (!confirm(`Send ${total} old website leads to TruContractor? Do this only once — running it again creates duplicates there.`)) return;
    setState("sending");
    setError("");
    let offset = 0, sent = 0, failed = 0;
    try {
      for (;;) {
        const res = await fetch("/api/admin/leads/trucontractor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offset }),
        });
        const d = await res.json();
        if (!res.ok || d.error) throw new Error(d.error || "Request failed");
        sent += d.sent; failed += d.failed; offset = d.next;
        setProgress({ sent, failed, done: offset });
        if (d.done) break;
      }
      try { localStorage.setItem(DONE_KEY, new Date().toISOString()); } catch {}
      setState("done");
    } catch (e) {
      setError(`${e.message}. Stopped after ${offset} leads; running again would resend those.`);
      setState("error");
    }
  }

  const sinceText = before ? new Date(before).toLocaleString("en-AE", { dateStyle: "medium", timeStyle: "short" }) : "";

  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm dark:border-slate-800 dark:bg-slate-900/50">
      <p className="font-semibold">TruContractor</p>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        New enquiries are sent to TruContractor (Leads → Website) automatically.
        {sinceText && ` Leads saved before ${sinceText} can be sent once with the button below.`} Job applications are not sent.
      </p>
      {error && <p className="mt-2 text-red-600">{error}</p>}
      {state === "done" ? (
        <p className="mt-3 font-medium text-emerald-700 dark:text-emerald-400">
          Done: {progress.sent} sent{progress.failed ? `, ${progress.failed} failed` : ""}.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={run}
            disabled={state === "sending" || !total}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-slate-900"
          >
            {state === "sending" ? `Sending… ${progress.done}/${total}` : `Send ${total ?? "…"} old leads to TruContractor`}
          </button>
          {doneEarlier && state === "idle" && (
            <span className="text-xs text-amber-700 dark:text-amber-400">Already sent from this browser — sending again creates duplicates.</span>
          )}
        </div>
      )}
    </div>
  );
}
