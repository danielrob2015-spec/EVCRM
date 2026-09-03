const TZ = "America/Chicago";

/** Today's date in Chicago time, as YYYY-MM-DD (matches Postgres `date`). */
export function chicagoToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: TZ }); // en-CA gives YYYY-MM-DD
}

export function chicagoNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: TZ }));
}

/** Weekday + date header for Home, e.g. "Tuesday, September 2". */
export function chicagoHeaderDate(): string {
  return new Date().toLocaleDateString("en-US", {
    timeZone: TZ,
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** Days between a YYYY-MM-DD date and Chicago-today. Positive = in the past. */
export function daysSince(dateStr: string | null | undefined): number | null {
  if (!dateStr) return null;
  const today = new Date(chicagoToday() + "T00:00:00Z");
  const then = new Date(dateStr + "T00:00:00Z");
  const diffMs = today.getTime() - then.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/** Days until a future YYYY-MM-DD date. Negative = overdue. */
export function daysUntil(dateStr: string | null | undefined): number | null {
  const d = daysSince(dateStr);
  return d === null ? null : -d;
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "No dated visit";
  const d = new Date(dateStr + "T00:00:00Z");
  return d.toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });
}

export function formatDateTime(d: Date): string {
  return d.toLocaleString("en-US", {
    timeZone: TZ,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
