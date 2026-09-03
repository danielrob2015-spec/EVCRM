"use client";

import { useState } from "react";
import { toast } from "sonner";
import { changePasswordAction } from "@/app/actions/settings";

export default function ChangePasswordForm({ forced }: { forced: boolean }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit() {
    setSaving(true);
    const res = await changePasswordAction(current, next);
    setSaving(false);
    if (res?.error) {
      toast.error(res.error);
    } else {
      toast.success("Password changed.");
      setCurrent("");
      setNext("");
    }
  }

  return (
    <div className="card p-4 space-y-3">
      <h3 className="font-heading font-semibold text-navy text-sm">Change password</h3>
      {forced && (
        <p className="text-xs text-warn">
          You're on a temp password. Set your own so you don't have to remember the generated one.
        </p>
      )}
      <label className="block">
        <span className="text-xs text-muted-foreground">Current password</span>
        <input type="password" className="input mt-1" value={current} onChange={(e) => setCurrent(e.target.value)} />
      </label>
      <label className="block">
        <span className="text-xs text-muted-foreground">New password</span>
        <input type="password" className="input mt-1" value={next} onChange={(e) => setNext(e.target.value)} />
      </label>
      <button className="btn-outline" disabled={saving} onClick={submit}>
        {saving ? "Saving…" : "Update password"}
      </button>
    </div>
  );
}
