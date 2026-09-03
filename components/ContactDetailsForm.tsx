"use client";

import { useState } from "react";
import { toast } from "sonner";
import { updateContactDetailsAction } from "@/app/actions/contacts";

export default function ContactDetailsForm({
  personId,
  initial,
}: {
  personId: string;
  initial: { name: string; jobTitle: string; phone: string; email: string };
}) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await updateContactDetailsAction(personId, form);
    setSaving(false);
    if (res?.error) toast.error(res.error);
    else toast.success("Saved.");
  }

  return (
    <div className="card p-4 space-y-3">
      <h3 className="font-heading font-semibold text-navy text-sm">Contact details</h3>
      <p className="text-xs text-muted-foreground">
        Fix the name, title, phone, or email. Customer records stay as they are.
      </p>
      <div className="grid grid-cols-1 gap-3">
        <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
        <Field label="Job title" value={form.jobTitle} onChange={(v) => setForm({ ...form, jobTitle: v })} />
        <Field label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} type="email" />
      </div>
      <button className="btn-primary" onClick={save} disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </button>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      <input className="input mt-1" type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
