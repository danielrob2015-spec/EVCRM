"use client";

import { useState } from "react";
import { toast } from "sonner";
import { reassignCustomerAction } from "@/app/actions/customers";
import { REGIONS } from "@/lib/constants";
import type { BookRow } from "@/lib/queries";

export default function ReassignCustomerForm({
  accountNumber,
  currentRepCode,
  currentRegion,
  books,
}: {
  accountNumber: string;
  currentRepCode: string | null;
  currentRegion: string;
  books: BookRow[];
}) {
  const [repCode, setRepCode] = useState(currentRepCode ?? "");
  const [region, setRegion] = useState(currentRegion);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await reassignCustomerAction(accountNumber, { repCode: repCode || null, region });
    setSaving(false);
    if (res?.error) toast.error(res.error);
    else toast.success("Customer moved.");
  }

  return (
    <div className="card p-4 space-y-3">
      <h3 className="font-heading font-semibold text-navy text-sm">Reassign this customer</h3>
      <p className="text-xs text-muted-foreground">
        Moving the customer moves everyone at this location who still follows the customer book.
      </p>
      <div className="grid grid-cols-1 gap-3">
        <label className="block">
          <span className="text-xs text-muted-foreground">Call book</span>
          <select className="select mt-1" value={repCode} onChange={(e) => setRepCode(e.target.value)}>
            <option value="">Unassigned</option>
            {books.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs text-muted-foreground">Region</span>
          <select className="select mt-1" value={region} onChange={(e) => setRegion(e.target.value)}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
      </div>
      <button className="btn-outline" onClick={save} disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </button>
    </div>
  );
}
