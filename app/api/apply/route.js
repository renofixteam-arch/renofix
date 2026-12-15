import { NextResponse } from "next/server";
import { getServiceClient } from "../../../lib/supabase-admin";

// Job applications from /careers. Stored in the leads table (shown in
// /admin/leads) with service "Job application: <role>", so no schema change
// is needed. Phone numbers from outside the UAE are accepted.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (body.company) return NextResponse.json({ ok: true }); // honeypot

  const clean = (v, n) => String(v || "").trim().slice(0, n);
  const name = clean(body.name, 120);
  const phone = clean(body.phone, 40);
  const role = clean(body.role, 80);
  const experience = clean(body.experience, 40);
  const location = clean(body.location, 80);
  const email = clean(body.email, 120);
  const note = clean(body.message, 1200);

  if (!name || !phone || !role) {
    return NextResponse.json({ error: "Please add your name, phone number and role." }, { status: 400 });
  }
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length < 7 || digits.length > 15) {
    return NextResponse.json({ error: "Please enter a valid phone number with country code." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address, or leave it empty." }, { status: 400 });
  }

  const message = [
    experience && `Experience: ${experience}`,
    email && `Email: ${email}`,
    note,
  ].filter(Boolean).join("\n");

  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ error: "Not configured" }, { status: 500 });

  const { error } = await supabase
    .from("leads")
    .insert({ name, phone, service: `Job application: ${role}`, area: location, message, status: "new" });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
