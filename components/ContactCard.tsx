import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";
import { customerTitle, visitKindLabel, telHref, mailHref } from "@/lib/format";
import { daysSince, formatDate } from "@/lib/dates";
import LogVisitButton from "./LogVisitButton";
import type { PersonRow } from "@/lib/queries";

export default function ContactCard({
  person,
  bookLabel,
}: {
  person: PersonRow;
  bookLabel: string | null;
}) {
  const title = customerTitle(person.customer_name, person.city);
  const region = person.person_region || person.customer_region;
  const days = daysSince(person.last_contact_date);
  const badgeTone = days === null || days >= 30 ? "badge-danger" : days >= 14 ? "badge-warn" : "badge-ok";
  const badgeText = days === null ? "No visit" : `${days}d`;

  return (
    <div className="card p-4 flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link href={`/contacts/${person.id}`} className="font-heading font-semibold text-navy hover:underline truncate block">
            {person.name}
          </Link>
          <div className="text-sm text-muted-foreground truncate">{title}</div>
        </div>
        <span className={badgeTone}>{badgeText}</span>
      </div>

      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin size={12} />
        <span className="truncate">{person.city ? `${person.city} · ${region}` : region}</span>
      </div>

      <div className="flex flex-wrap gap-3 text-sm">
        {person.phone && (
          <a href={telHref(person.phone)} className="text-primary flex items-center gap-1">
            <Phone size={14} /> {person.phone}
          </a>
        )}
        {person.email && (
          <a href={mailHref(person.email)} className="text-primary flex items-center gap-1 truncate max-w-[180px]">
            <Mail size={14} /> <span className="truncate">{person.email}</span>
          </a>
        )}
      </div>

      <div className="text-xs text-muted-foreground">
        {bookLabel ?? "Unassigned"}
        {person.last_contact_kind && ` · ${visitKindLabel(person.last_contact_kind)}`}
        {` · ${person.note_count} note${person.note_count === 1 ? "" : "s"}`}
      </div>

      <div className="flex gap-2 pt-1">
        <Link href={`/contacts/${person.id}`} className="btn-outline flex-1 h-9 text-sm">
          Open
        </Link>
        <LogVisitButton
          accountNumber={person.account_number}
          defaultPersonName={person.name}
          className="btn-primary flex-1 h-9 text-sm"
        />
      </div>
    </div>
  );
}
