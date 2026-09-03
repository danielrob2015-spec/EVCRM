"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarClock } from "lucide-react";
import { chicagoToday, addDays } from "@/lib/dates";

export default function FollowUpForm({
  currentFollowUpOn,
  currentCadence,
  onSave,
}: {
  currentFollowUpOn: string | null;
  currentCadence: number;
  onSave: (data: { followUpOn: string | null; cadenceDays: number }) => Promise<{ error?: string } | void>;
}) {
  const today = chicagoToday();
  const [cadence, setCadence] = useState(currentCadence || 30);
  const [followUpOn, setFollowUpOn] = useState(currentFollowUpOn || addDays(today, currentCadence || 30));
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const res = await onSave({ followUpOn, cadenceDays: cadence });
    setSaving(false);
    if (res?.error) toast.error(res.error);
    else toast.success("Reminder set.");
  }

  return (
    <div className="card p-4 space-y-3">
      <h3 className="font-heading font-semibold text-navy text-sm flex items-center gap-2">
        <CalendarClock size={16} /> Set a reminder
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs text-muted-foreground">Cadence (days)</span>
          <input
            type="number"
            className="input mt-1"
            value={cadence}
            onChange={(e) => setCadence(Number(e.target.value) || 30)}
          />
        </label>
        <label className="block">
          <span className="text-xs text-muted-foreground">Follow-up date</span>
          <input type="date" className="input mt-1" value={followUpOn} onChange={(e) => setFollowUpOn(e.target.value)} />
        </label>
      </div>
      <button className="btn-outline" onClick={save} disabled={saving}>
        {saving ? "Saving…" : "Save reminder"}
      </button>
    </div>
  );
}
