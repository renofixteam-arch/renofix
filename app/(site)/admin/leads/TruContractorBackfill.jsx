// The one-time bulk send of old leads to TruContractor is done (30 Dec 2026).
// Its button was removed after a second press duplicated every lead there;
// a lead that is still missing is sent with its own "Send to TruContractor" link.
export default function TruContractorBackfill() {
  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm dark:border-slate-800 dark:bg-slate-900/50">
      <p className="font-semibold">TruContractor</p>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        New enquiries are sent to TruContractor (Leads → Website) automatically. Old leads were sent once on
        30 Dec 2026. If one is missing there, use &ldquo;Send to TruContractor&rdquo; on that lead only. Job
        applications are not sent.
      </p>
    </div>
  );
}
