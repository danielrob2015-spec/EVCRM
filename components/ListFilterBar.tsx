"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Search } from "lucide-react";
import { REGIONS } from "@/lib/constants";
import type { BookRow } from "@/lib/queries";

export default function ListFilterBar({
  isAdmin,
  books,
  showUnassignedRegion = false,
}: {
  isAdmin: boolean;
  books: BookRow[];
  showUnassignedRegion?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [searchDraft, setSearchDraft] = useState(searchParams.get("q") ?? "");

  const region = searchParams.get("region") ?? "All";
  const sort = searchParams.get("sort") ?? "newest";
  const book = searchParams.get("book") ?? "all";

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
      params.delete("page");
      startTransition(() => router.push(`${pathname}?${params.toString()}`));
    },
    [router, pathname, searchParams]
  );

  function onSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setParam("q", searchDraft);
  }

  const regionOptions = showUnassignedRegion && isAdmin ? ["All", "Unassigned", ...REGIONS] : ["All", ...REGIONS];

  return (
    <div className="sticky top-14 md:top-[6.75rem] z-20 bg-bg pt-2 pb-3 -mx-4 px-4 space-y-2.5">
      <form onSubmit={onSearchSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="input pl-9"
            placeholder="Search name, company, city, phone, email…"
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
          />
        </div>
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 md:mx-0 md:px-0">
        {regionOptions.map((r) => (
          <button
            key={r}
            onClick={() => setParam("region", r === "All" ? null : r)}
            className={`chip ${region === r ? "chip-selected" : ""}`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <select className="select w-auto" value={sort} onChange={(e) => setParam("sort", e.target.value)}>
          <option value="newest">Newest visit first</option>
          <option value="oldest">Oldest visit first</option>
        </select>

        {isAdmin && (
          <select className="select w-auto" value={book} onChange={(e) => setParam("book", e.target.value)}>
            <option value="all">All books</option>
            <option value="unassigned">Unassigned</option>
            {books.map((b) => (
              <option key={b.code} value={b.code}>
                {b.name}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
