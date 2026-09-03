"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Copy, Check } from "lucide-react";
import {
  approveUserAction,
  disableUserAction,
  restoreUserAction,
  setRoleAction,
  setUserBooksAction,
  generateTempPasswordAction,
} from "@/app/actions/team";
import type { BookRow } from "@/lib/queries";

type Member = {
  id: string;
  email: string;
  displayName: string;
  accessRole: "admin" | "rep";
  status: "pending" | "approved" | "disabled";
  repCodes: string[];
  createdAt: string;
};

export default function TeamTable({
  members,
  books,
  currentUserId,
}: {
  members: Member[];
  books: BookRow[];
  currentUserId: string;
}) {
  return (
    <div className="space-y-3">
      {members.map((m) => (
        <MemberCard key={m.id} member={m} books={books} isSelf={m.id === currentUserId} />
      ))}
    </div>
  );
}

function MemberCard({ member, books, isSelf }: { member: Member; books: BookRow[]; isSelf: boolean }) {
  const [busy, setBusy] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [books_, setBooks_] = useState<string[]>(member.repCodes ?? []);

  function toggleBook(code: string) {
    setBooks_((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  }

  async function saveBooks() {
    setBusy(true);
    await setUserBooksAction(member.id, books_);
    setBusy(false);
    toast.success("Books updated.");
  }

  async function act(fn: () => Promise<any>, label: string) {
    setBusy(true);
    await fn();
    setBusy(false);
    toast.success(label);
  }

  async function makeTempPassword() {
    setBusy(true);
    const res = await generateTempPasswordAction(member.id);
    setBusy(false);
    if (res.tempPassword) {
      setTempPassword(res.tempPassword);
    }
  }

  const statusBadge =
    member.status === "approved" ? "badge-ok" : member.status === "pending" ? "badge-warn" : "badge-danger";

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="font-heading font-semibold text-navy">
            {member.displayName} {isSelf && <span className="text-xs text-muted-foreground">(you)</span>}
          </div>
          <div className="text-sm text-muted-foreground">{member.email}</div>
        </div>
        <div className="flex gap-2 items-center">
          <span className={statusBadge}>{member.status}</span>
          <span className="badge bg-muted text-navy capitalize">{member.accessRole}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {member.status === "pending" && (
          <button className="btn-primary h-9 text-sm" disabled={busy} onClick={() => act(() => approveUserAction(member.id), "Approved.")}>
            Approve
          </button>
        )}
        {member.status === "approved" && !isSelf && (
          <button className="btn-outline h-9 text-sm" disabled={busy} onClick={() => act(() => disableUserAction(member.id), "Disabled.")}>
            Disable
          </button>
        )}
        {member.status === "disabled" && (
          <button className="btn-outline h-9 text-sm" disabled={busy} onClick={() => act(() => restoreUserAction(member.id), "Restored.")}>
            Restore
          </button>
        )}
        {!isSelf && (
          <button
            className="btn-outline h-9 text-sm"
            disabled={busy}
            onClick={() =>
              act(() => setRoleAction(member.id, member.accessRole === "admin" ? "rep" : "admin"), "Role updated.")
            }
          >
            {member.accessRole === "admin" ? "Demote to rep" : "Promote to admin"}
          </button>
        )}
        <button className="btn-outline h-9 text-sm" disabled={busy} onClick={makeTempPassword}>
          Make temp password
        </button>
      </div>

      {tempPassword && (
        <div className="card bg-muted/50 p-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Temp password (shown once)</p>
            <p className="font-mono font-semibold text-navy">{tempPassword}</p>
          </div>
          <button
            className="btn-outline h-9 text-sm"
            onClick={() => {
              navigator.clipboard.writeText(tempPassword);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy"}
          </button>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold text-muted-foreground mb-1.5">Sales books they can open</p>
        <div className="flex flex-wrap gap-2">
          {books.map((b) => (
            <button
              key={b.code}
              onClick={() => toggleBook(b.code)}
              className={`chip ${books_.includes(b.code) ? "chip-selected" : ""}`}
            >
              {b.name}
            </button>
          ))}
        </div>
        <button className="btn-outline h-9 text-sm mt-2" disabled={busy} onClick={saveBooks}>
          Save books
        </button>
      </div>
    </div>
  );
}
