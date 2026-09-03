"use client";

import { useState } from "react";
import { CalendarClock, X } from "lucide-react";
import { toast } from "sonner";
import { logVisitAction } from "@/app/actions/visits";
import { chicagoToday, addDays } from "@/lib/dates";
import { VISIT_KINDS } from "@/lib/constants";

export default function LogVisitDialog({
  accountNumber,
  customerName,
  existingPeople = [],
  defaultPersonName,
  onClose,
}: {
  accountNumber: string;
  customerName?: string;
  existingPeople?: string[];
  defaultPersonName?: string;
  onClose: () => void;
}) {
  const today = chicagoToday();
  const [kind, setKind] = useState<"in_person" | "phone" | "email">("in_person");
  const [date, setDate] = useState(today);
  const [selectedPeople, setSelectedPeople] = useState<string[]>(
    defaultPersonName ? [defaultPersonName] : []
  );
  const [newName, setNewName] = useState("");
  const [notes, setNotes] = useState("");
  const [setFollowUp, setSetFollowUp] = useState(true);
  const [cadence, setCadence] = useState(30);
  const [followUpOn, setFollowUpOn] = useState(addDays(today, 30));
  const [submitting, setSubmitting] = useState(false);

  function togglePerson(name: string) {
    setSelectedPeople((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  }

  function addNewName() {
    const n = newName.trim();
    if (!n) return;
    if (!selectedPeople.includes(n)) setSelectedPeople((prev) => [...prev, n]);
    setNewName("");
  }

  async function submit() {
    if (notes.trim().length < 3) {
      toast.error("Add a few words about what was discussed.");
      return;
    }
    setSubmitting(true);
    const res = await logVisitAction({
      accountNumber,
      kind,
      occurredOn: date,
      peopleNames: selectedPeople,
      notes,
      setFollowUp,
      followUpOn: setFollowUp ? followUpOn : undefined,
      cadenceDays: cadence,
    });
    setSubmitting(false);
    if (res?.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Visit logged.");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 p-0 md:p-4">
      <div className="bg-card w-full md:max-w-lg md:rounded-card rounded-t-card max-h-[92dvh] overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border px-4 h-14 flex items-center justify-between">
          <h2 className="font-heading font-semibold text-navy">
            Log visit{customerName ? ` — ${customerName}` : ""}
          </h2>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-control hover:bg-muted">
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <span className="text-xs font-semibold text-muted-foreground">Kind</span>
            <div className="flex gap-2 mt-1.5">
              {VISIT_KINDS.map((k) => (
                <button
                  key={k.value}
                  onClick={() => setKind(k.value as any)}
                  className={`chip h-10 px-4 ${kind === k.value ? "chip-selected" : ""}`}
                >
                  {k.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-muted-foreground">Date</span>
            <input type="date" className="input mt-1" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>

          <div>
            <span className="text-xs font-semibold text-muted-foreground">People met</span>
            {existingPeople.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-1.5">
                {existingPeople.map((name) => (
                  <button
                    key={name}
                    onClick={() => togglePerson(name)}
                    className={`chip ${selectedPeople.includes(name) ? "chip-selected" : ""}`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2 mt-2">
              <input
                className="input"
                placeholder="Add a new name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addNewName();
                  }
                }}
              />
              <button type="button" onClick={addNewName} className="btn-outline px-4">
                Add
              </button>
            </div>
            {selectedPeople.filter((n) => !existingPeople.includes(n)).length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedPeople
                  .filter((n) => !existingPeople.includes(n))
                  .map((name) => (
                    <span key={name} className="chip chip-selected">
                      {name}
                      <button onClick={() => togglePerson(name)} className="ml-1">
                        <X size={12} />
                      </button>
                    </span>
                  ))}
              </div>
            )}
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-muted-foreground">Notes</span>
            <textarea
              className="input mt-1 h-28 py-2"
              placeholder="What was discussed?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <div className="card p-3 bg-muted/40">
            <label className="flex items-center gap-2 text-sm font-semibold text-navy">
              <input
                type="checkbox"
                checked={setFollowUp}
                onChange={(e) => setSetFollowUp(e.target.checked)}
              />
              <CalendarClock size={16} /> Set a follow-up
            </label>
            {setFollowUp && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                <label className="block">
                  <span className="text-xs text-muted-foreground">Cadence (days)</span>
                  <input
                    type="number"
                    className="input mt-1"
                    value={cadence}
                    onChange={(e) => {
                      const v = Number(e.target.value) || 30;
                      setCadence(v);
                      setFollowUpOn(addDays(date || today, v));
                    }}
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-muted-foreground">Follow-up date</span>
                  <input
                    type="date"
                    className="input mt-1"
                    value={followUpOn}
                    onChange={(e) => setFollowUpOn(e.target.value)}
                  />
                </label>
              </div>
            )}
          </div>

          <button className="btn-primary w-full" disabled={submitting} onClick={submit}>
            {submitting ? "Saving…" : "Save visit"}
          </button>
        </div>
      </div>
    </div>
  );
}
