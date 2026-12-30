import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isValidToken, COOKIE_NAME } from "../../../../../lib/auth";
import { getServiceClient } from "../../../../../lib/supabase-admin";
import { SITE } from "../../../../../lib/site";
import {
  TC_BACKFILL_BEFORE,
  isCustomerLead,
  sendLeadToTruContractor,
} from "../../../../../lib/trucontractor";

// One-time backfill: sends customer leads saved before TC_BACKFILL_BEFORE to
// TruContractor. GET counts them; POST sends one batch, oldest first, and
// returns the offset of the next batch so the admin page can loop.
const BATCH = 20;

function guard() {
  return isValidToken(cookies().get(COOKIE_NAME)?.value);
}

async function oldLeads(supabase) {
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .lt("created_at", TC_BACKFILL_BEFORE)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []).filter(isCustomerLead);
}

export async function GET() {
  if (!guard()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  try {
    const leads = await oldLeads(supabase);
    return NextResponse.json({ total: leads.length, before: TC_BACKFILL_BEFORE });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  if (!guard()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 500 });
  const { offset = 0 } = await request.json().catch(() => ({}));
  try {
    const leads = await oldLeads(supabase);
    const batch = leads.slice(offset, offset + BATCH);
    const results = await Promise.all(
      batch.map((l) =>
        sendLeadToTruContractor(l, {
          page: `${SITE.url}/request`,
          originalDate: new Date(l.created_at).toLocaleString("en-AE", { timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short" }),
        })
      )
    );
    const sent = results.filter(Boolean).length;
    const next = offset + batch.length;
    return NextResponse.json({ total: leads.length, sent, failed: batch.length - sent, next, done: next >= leads.length });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
