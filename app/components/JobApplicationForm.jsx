"use client";

import { useState } from "react";
import { CAREER_ROLES } from "../../lib/careers";

// Not a customer lead: this form does not call trackLead, so job
// applications are not counted as Google Ads / GA4 conversions.
export default function JobApplicationForm() {
  const [form, setForm] = useState({
    name: "", phone: "", role: "", roleOther: "", experience: "", location: "", email: "", message: "", company: "",
  });
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [error, setError] = useState("");

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    const role = form.role === "Other" ? form.roleOther.trim() : form.role;
    if (!form.name.trim() || !form.phone.trim() || !role) {
      setError("Please add your name, phone number and the role you are applying for.");
      return;
    }
    setStatus("sending");
    setError("");
    const res = await fetch("/api/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, role }),
    });
    if (res.ok) {
      setStatus("done");
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Something went wrong. Please apply on WhatsApp instead.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-2xl text-amber-600">
          ✓
        </div>
        <h3 className="mt-4 font-display text-lg font-semibold">Application received</h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Thank you. We review every application and will contact you if your skills match a role we are hiring for.
        </p>
      </div>
    );
  }

  const field =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/30 dark:border-slate-700 dark:bg-slate-800";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">Apply now</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
        Takes a minute. We&apos;ll contact you on the number you give.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium">Full name</label>
          <input className={field} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your name" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Phone / WhatsApp</label>
          <input className={field} value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+971 5x xxx xxxx" inputMode="tel" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Role / trade</label>
          <select className={field} value={form.role} onChange={(e) => set("role", e.target.value)}>
            <option value="">Select a role</option>
            {CAREER_ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Years of experience</label>
          <select className={field} value={form.experience} onChange={(e) => set("experience", e.target.value)}>
            <option value="">Select</option>
            {["Less than 1 year", "1–3 years", "3–5 years", "5–10 years", "10+ years"].map((x) => (
              <option key={x} value={x}>{x}</option>
            ))}
          </select>
        </div>
        {form.role === "Other" && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Your role</label>
            <input className={field} value={form.roleOther} onChange={(e) => set("roleOther", e.target.value)} placeholder="e.g. Aluminium fabricator" />
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-sm font-medium">Where are you now?</label>
          <select className={field} value={form.location} onChange={(e) => set("location", e.target.value)}>
            <option value="">Select</option>
            <option value="In UAE">In the UAE</option>
            <option value="Outside UAE">Outside the UAE</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium">Email (optional)</label>
          <input className={field} value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" inputMode="email" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium">About you (optional)</label>
          <textarea className={field} rows={3} value={form.message} onChange={(e) => set("message", e.target.value)} placeholder="Previous companies, the kind of projects you have worked on, visa status..." />
        </div>
      </div>

      {/* Honeypot (hidden from users) */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={form.company}
        onChange={(e) => set("company", e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={status === "sending"}
        className="mt-5 w-full rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-amber-400 disabled:opacity-60"
      >
        {status === "sending" ? "Sending..." : "Send application"}
      </button>
    </div>
  );
}
