import JobApplicationForm from "../../components/JobApplicationForm";
import { SITE } from "../../../lib/site";
import { CAREER_ROLES, CAREER_WHATSAPP_TEXT } from "../../../lib/careers";

export const metadata = {
  title: "Careers — Jobs in Renovation & MEP in Dubai",
  description:
    "Work with RenoFix Plus in Dubai. We welcome applications from site supervisors, engineers, MEP technicians, tile masons, painters, carpenters and other skilled trades.",
  alternates: { canonical: `${SITE.url}/careers` },
};

export default function CareersPage() {
  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(CAREER_WHATSAPP_TEXT)}`;

  return (
    <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
      <p className="font-display text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
        Careers
      </p>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Work with RenoFix Plus</h1>
      <p className="mt-3 text-slate-600 dark:text-slate-400">
        We are a renovation, MEP and fit-out contractor in Dubai, and our work depends on skilled, reliable people who
        take pride in a clean finish. If that sounds like you, send us your details. We keep every application on file
        and contact candidates when a suitable role opens.
      </p>

      <section className="mt-10">
        <h2 className="font-display text-xl font-bold tracking-tight">Roles and trades we hire for</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {CAREER_ROLES.map((r) => (
            <li key={r} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              {r}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10">
        <JobApplicationForm />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
        <p>
          Prefer WhatsApp?{" "}
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            data-no-lead="true"
            className="font-semibold text-amber-600 hover:underline dark:text-amber-400"
          >
            Apply on WhatsApp
          </a>{" "}
          and send your CV there, or email it to{" "}
          <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Job application")}`} className="font-semibold text-amber-600 hover:underline dark:text-amber-400">
            {SITE.email}
          </a>{" "}
          with the role in the subject line.
        </p>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          RenoFix Plus never asks candidates for money for a job offer or a visa. If anyone asks you to pay in our
          name, please report it to us.
        </p>
      </div>
    </main>
  );
}
