import Link from "next/link";
import { MapPin } from "lucide-react";
import { customerTitle, visitKindLabel } from "@/lib/format";
import { daysSince, formatDate } from "@/lib/dates";
import LogVisitButton from "./LogVisitButton";
import type { CustomerRow } from "@/lib/queries";

export default function CustomerCard({
  customer,
  bookLabel,
}: {
  customer: CustomerRow;
  bookLabel: string | null;
}) {
  const title = customerTitle(customer.name, customer.city);
  const days = daysSince(customer.last_contact_date);
  const badgeTone = days === null || days >= 30 ? "badge-danger" : days >= 14 ? "badge-warn" : "badge-ok";
  const badgeText = days === null ? "No visit" : `${days}d`;

  return (
    <div className="card p-4 flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/customers/${customer.account_number}`} className="font-heading font-semibold text-navy hover:underline truncate">
          {title}
        </Link>
        <span className={badgeTone}>{badgeText}</span>
      </div>

      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin size={12} />
        <span className="truncate">
          {customer.city ? `${customer.city}, ${customer.state}` : "No city on file"} · {customer.region}
        </span>
      </div>

      <div className="text-xs text-muted-foreground">
        {bookLabel ?? "Unassigned"}
        {customer.last_contact_kind && ` · ${visitKindLabel(customer.last_contact_kind)}`}
        {customer.last_contact_date && ` · ${formatDate(customer.last_contact_date)}`}
      </div>

      <div className="flex gap-2 pt-1">
        <Link href={`/customers/${customer.account_number}`} className="btn-outline flex-1 h-9 text-sm">
          Open
        </Link>
        <LogVisitButton
          accountNumber={customer.account_number}
          className="btn-primary flex-1 h-9 text-sm"
        />
      </div>
    </div>
  );
}
