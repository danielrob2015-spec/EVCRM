import Link from "next/link";
import { Phone } from "lucide-react";
import { customerTitle, telHref } from "@/lib/format";
import { daysSince } from "@/lib/dates";
import LogVisitButton from "./LogVisitButton";

type HomePerson = {
  id: string;
  account_number: string;
  name: string;
  phone: string;
  email: string;
  customer_name: string;
  city: string;
  last_contact_date: string | null;
  last_contact_kind: string | null;
};

export default function ContactMiniCard({ person }: { person: HomePerson }) {
  const days = daysSince(person.last_contact_date);
  const badgeTone = days === null || days >= 30 ? "badge-danger" : days >= 14 ? "badge-warn" : "badge-ok";

  return (
    <div className="card p-3 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <Link href={`/contacts/${person.id}`} className="font-semibold text-navy text-sm hover:underline truncate block">
          {person.name}
        </Link>
        <div className="text-xs text-muted-foreground truncate">{customerTitle(person.customer_name, person.city)}</div>
        <span className={`${badgeTone} mt-1`}>{days === null ? "No visit" : `${days}d ago`}</span>
      </div>
      <div className="flex gap-1.5 shrink-0">
        {person.phone && (
          <a href={telHref(person.phone)} className="w-9 h-9 rounded-control border border-border flex items-center justify-center text-primary">
            <Phone size={15} />
          </a>
        )}
        <LogVisitButton
          accountNumber={person.account_number}
          customerName={person.customer_name}
          defaultPersonName={person.name}
          className="btn-primary h-9 px-3 text-sm"
          label="Log"
        />
      </div>
    </div>
  );
}
