"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import CustomerCard from "./CustomerCard";
import type { CustomerRow } from "@/lib/queries";
import { bookName, type BookRow } from "@/lib/books";

export default function CustomersInfiniteList({
  initialRows,
  initialTotal,
  books,
}: {
  initialRows: CustomerRow[];
  initialTotal: number;
  books: BookRow[];
}) {
  const searchParams = useSearchParams();
  const key = searchParams.toString();
  const [rows, setRows] = useState(initialRows);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRows(initialRows);
    setTotal(initialTotal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading && rows.length < total) {
          loadMore();
        }
      },
      { rootMargin: "400px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length, total, loading]);

  async function loadMore() {
    setLoading(true);
    const params = new URLSearchParams(searchParams.toString());
    params.set("offset", String(rows.length));
    const res = await fetch(`/api/customers?${params.toString()}`);
    const data = await res.json();
    setRows((prev) => [...prev, ...data.rows]);
    setTotal(data.total);
    setLoading(false);
  }

  if (rows.length === 0) {
    return <p className="text-muted-foreground text-sm py-8 text-center">No customers match these filters.</p>;
  }

  return (
    <div>
      <p className="text-xs text-muted-foreground mb-2">
        {rows.length} of {total}
      </p>
      <div className="grid md:grid-cols-2 gap-3">
        {rows.map((c) => (
          <CustomerCard key={c.account_number} customer={c} bookLabel={bookName(books, c.assigned_rep_code)} />
        ))}
      </div>
      <div ref={sentinelRef} className="h-10 flex items-center justify-center">
        {loading && <span className="text-xs text-muted-foreground">Loading…</span>}
      </div>
    </div>
  );
}
