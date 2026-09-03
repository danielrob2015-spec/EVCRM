"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Download } from "lucide-react";
import { QUERY_PRESETS } from "@/lib/constants";

export default function QueryControls({ on, days }: { on: "contacts" | "customers"; days: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [daysDraft, setDaysDraft] = useState(String(days));

  function updateParams(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(next)) params.set(k, v);
    router.push(`${pathname}?${params.toString()}`);
  }

  function exportUrl() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("on", on);
    params.set("days", daysDraft || String(days));
    return `/api/query/export?${params.toString()}`;
  }

  return (
    <div className="space-y-3 mb-3">
      <div className="card p-1.5 flex gap-1 max-w-xs">
        {(["contacts", "customers"] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => updateParams({ on: mode })}
            className={`flex-1 h-10 rounded-control text-sm font-semibold capitalize transition-colors ${
              on === mode ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <input
          type="number"
          className="input w-28"
          value={daysDraft}
          onChange={(e) => setDaysDraft(e.target.value)}
        />
        <button className="btn-outline" onClick={() => updateParams({ days: daysDraft || "30" })}>
          Run query
        </button>
        <a href={exportUrl()} className="btn-primary">
          <Download size={16} /> Export
        </a>
      </div>

      <div className="flex gap-2">
        {QUERY_PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => {
              setDaysDraft(String(p));
              updateParams({ days: String(p) });
            }}
            className={`chip ${days === p ? "chip-selected" : ""}`}
          >
            {p} days
          </button>
        ))}
      </div>
    </div>
  );
}
