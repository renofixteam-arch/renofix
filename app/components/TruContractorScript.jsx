"use client";

import { useEffect } from "react";
import { SITE } from "../../lib/site";
import { TC_LEAD_URL } from "../../lib/trucontractor";

// Loads TruContractor's incoming-lead script only on the live domain.
// Vercel opens every deployment's *.vercel.app URL after a push, and the
// dashboard then showed that host as the connected website.
export default function TruContractorScript() {
  useEffect(() => {
    const live = new URL(SITE.url).hostname.replace(/^www\./, "");
    const host = window.location.hostname.replace(/^www\./, "");
    if (host !== live || document.querySelector('script[data-tc-lead]')) return;
    const s = document.createElement("script");
    s.src = TC_LEAD_URL;
    s.async = true;
    s.dataset.tcLead = "1";
    document.body.appendChild(s);
  }, []);
  return null;
}
