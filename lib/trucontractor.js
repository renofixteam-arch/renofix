// Sends RenoFix Plus website leads to the TruContractor business dashboard
// (business.quvera.ae → Leads → Website), using the same endpoint and body
// format as its incoming-lead script. The browser script only sees native
// <form> submits, and our forms post with fetch, so leads are sent from the
// server instead.
import { SITE } from "./site";

export const TC_LEAD_URL =
  "https://ribdorraxxhfbfkjhpie.supabase.co/functions/v1/incoming-lead?site=b20cdbf8-40bb-4aad-b3aa-35afdd3b531d";

// Leads saved before this moment were never sent live; the one-time backfill
// in /admin/leads sends those. Leads saved after it are sent as they arrive.
export const TC_BACKFILL_BEFORE = "2026-12-30T15:56:00Z";

// Job applications from /careers are not customer enquiries.
export function isCustomerLead(lead) {
  return !String(lead.service || "").startsWith("Job application");
}

function fieldsFor(lead, originalDate) {
  const f = (label, name, type, value) => (value ? { label, name, type, value: String(value).slice(0, 2000) } : null);
  return [
    f("Name", "name", "text", lead.name),
    f("Phone / WhatsApp", "phone", "tel", lead.phone),
    f("Service", "service", "select-one", lead.service),
    f("Area", "area", "select-one", lead.area),
    f("Details", "message", "textarea", lead.message),
    f("Original enquiry date", "original_date", "text", originalDate),
  ].filter(Boolean);
}

// Returns true if TruContractor accepted the lead. Never throws.
export async function sendLeadToTruContractor(lead, opts) {
  return (await deliverLead(lead, opts)).ok;
}

// Same, but returns { ok, status } (status 0 = no answer / timeout).
export async function deliverLead(lead, { page, originalDate } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(TC_LEAD_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ fields: fieldsFor(lead, originalDate), page: page || SITE.url }),
      signal: controller.signal,
    });
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  } finally {
    clearTimeout(timer);
  }
}
