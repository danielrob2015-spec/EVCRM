"use client";

import Link from "next/link";
import { RefreshCw, LogOut } from "lucide-react";
import { useState, useTransition } from "react";
import { signOutAction } from "@/app/actions/auth";
import { refreshImportAction } from "@/app/actions/refresh";
import { toast } from "sonner";

export default function Header({
  bookLabel,
  lastPull,
}: {
  bookLabel: string;
  lastPull: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [signingOut, setSigningOut] = useState(false);

  function onRefresh() {
    startTransition(async () => {
      const res = await refreshImportAction();
      if (res?.error) {
        toast.error(res.error);
      } else {
        toast.success(
          `Refreshed — ${res.customersInserted} new customers, ${res.peopleInserted} new contacts.`
        );
      }
    });
  }

  return (
    <header className="sticky top-0 z-30 bg-primary text-primary-foreground">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center font-heading font-bold text-sm shrink-0">
            EV
          </span>
          <span className="font-heading font-semibold text-lg truncate">Callbook</span>
        </Link>
        <div className="hidden md:block text-xs text-white/80 truncate">{bookLabel}</div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onRefresh}
            disabled={pending}
            title={lastPull ? `Last pull: ${lastPull}` : "Refresh"}
            className="w-9 h-9 rounded-control hover:bg-white/10 flex items-center justify-center disabled:opacity-50"
          >
            <RefreshCw size={18} className={pending ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => {
              setSigningOut(true);
              signOutAction();
            }}
            disabled={signingOut}
            title="Sign out"
            className="w-9 h-9 rounded-control hover:bg-white/10 flex items-center justify-center disabled:opacity-50"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
