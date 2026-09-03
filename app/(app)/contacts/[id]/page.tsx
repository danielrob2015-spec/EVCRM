import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, MessageSquare, Mail, MapPin, Share2, Download } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getPersonDetail,
  getCompanyMates,
  getPersonActivities,
  getBooks,
  bookName,
} from "@/lib/queries";
import { customerTitle, telHref, smsHref, mailHref, mapsHref, visitKindLabel } from "@/lib/format";
import { daysSince, formatDate } from "@/lib/dates";
import LogVisitButton from "@/components/LogVisitButton";
import ContactDetailsForm from "@/components/ContactDetailsForm";
import ReassignPersonForm from "@/components/ReassignPersonForm";
import ReassignCustomerForm from "@/components/ReassignCustomerForm";
import FollowUpForm from "@/components/FollowUpForm";
import { setPersonFollowUpAction } from "@/app/actions/contacts";
import { setCustomerFollowUpAction } from "@/app/actions/customers";

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = (await getCurrentUser())!;
  const person = await getPersonDetail(user, id);
  if (!person) notFound();

  const books = await getBooks();
  const [mates, activities] = await Promise.all([
    getCompanyMates(user, person.account_number, person.id),
    getPersonActivities(person.id),
  ]);

  const title = customerTitle(person.customer_name, person.city);
  const days = daysSince(person.last_contact_date);
  const effectiveBookCode = person.rep_codes?.length ? person.rep_codes[0] : person.assigned_rep_code;
  const effectiveBookName = person.rep_codes?.length
    ? bookName(books, person.rep_codes[0])
    : person.assigned_rep_name;

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl">{person.name}</h1>
        <Link
          href={`/customers/${person.account_number}`}
          className="text-primary text-sm hover:underline flex items-center gap-1 mt-0.5"
        >
          <MapPin size={14} /> {title}
        </Link>
        <p className="text-xs text-muted-foreground mt-1">
          {effectiveBookName ?? "Unassigned"} · Account #{person.account_number}
          {person.job_title && ` · ${person.job_title}`}
        </p>
        <span className={`${days === null || days >= 30 ? "badge-danger" : days >= 14 ? "badge-warn" : "badge-ok"} mt-2`}>
          {days === null ? "No dated visit" : `${days} days since last contact`}
        </span>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        {person.phone && (
          <a href={telHref(person.phone)} className="btn-outline">
            <Phone size={16} /> Call
          </a>
        )}
        {person.phone && (
          <a href={smsHref(person.phone)} className="btn-outline">
            <MessageSquare size={16} /> Text
          </a>
        )}
        {person.email && (
          <a href={mailHref(person.email)} className="btn-outline">
            <Mail size={16} /> Email
          </a>
        )}
        <a href={mapsHref(person.customer_name, person.city, person.state)} target="_blank" className="btn-outline">
          <MapPin size={16} /> Maps
        </a>
        <a
          href={`data:text/vcard;charset=utf-8,${encodeURIComponent(
            `BEGIN:VCARD\nVERSION:3.0\nFN:${person.name}\nORG:${person.customer_name}\nTITLE:${person.job_title}\nTEL;TYPE=CELL:${person.phone}\nEMAIL:${person.email}\nEND:VCARD`
          )}`}
          download={`${person.name}.vcf`}
          className="btn-outline"
        >
          <Download size={16} /> Save
        </a>
        <LogVisitButton
          accountNumber={person.account_number}
          customerName={person.customer_name}
          defaultPersonName={person.name}
          existingPeople={[person.name, ...mates.map((m) => m.name)]}
        />
      </div>

      {/* Contact details form — every approved user */}
      <ContactDetailsForm
        personId={person.id}
        initial={{ name: person.name, jobTitle: person.job_title, phone: person.phone, email: person.email }}
      />

      {/* Admin reassign */}
      {user.accessRole === "admin" && (
        <div className="grid md:grid-cols-2 gap-3">
          <ReassignPersonForm
            personId={person.id}
            currentRepCode={person.rep_codes?.length ? person.rep_codes[0] : null}
            currentRegion={person.region}
            customerName={person.customer_name}
            customerRegion={person.customer_region}
            books={books}
          />
          <ReassignCustomerForm
            accountNumber={person.account_number}
            currentRepCode={person.assigned_rep_code}
            currentRegion={person.customer_region}
            books={books}
          />
        </div>
      )}

      {/* Reminder */}
      <FollowUpForm
        currentFollowUpOn={person.follow_up_on}
        currentCadence={person.cadence_days}
        onSave={async (data) => {
          "use server";
          return setPersonFollowUpAction(person.id, data);
        }}
      />

      <Link href={`/customers/${person.account_number}`} className="btn-ghost w-full md:w-auto">
        Open customer
      </Link>

      {/* Also at this company */}
      {mates.length > 0 && (
        <div>
          <h3 className="font-heading font-semibold text-navy text-sm mb-2">Also at this company</h3>
          <div className="card divide-y divide-border">
            {mates.map((m) => (
              <Link key={m.id} href={`/contacts/${m.id}`} className="flex items-center justify-between p-3 hover:bg-muted/50">
                <span className="text-sm text-navy">{m.name}</span>
                <span className="text-xs text-muted-foreground">
                  {m.last_contact_kind ? `${visitKindLabel(m.last_contact_kind)} · ` : ""}
                  {formatDate(m.last_contact_date)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* What was discussed */}
      <div>
        <h3 className="font-heading font-semibold text-navy text-sm mb-2">What was discussed</h3>
        {activities.length === 0 ? (
          <p className="text-muted-foreground text-sm">No notes yet.</p>
        ) : (
          <div className="space-y-2">
            {activities.map((a) => (
              <div key={a.id} className="card p-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-navy">{visitKindLabel(a.kind)}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(a.occurred_on)} · {a.author_name}
                    {a.source === "spreadsheet" && <span className="badge-ok ml-2">Contact project</span>}
                  </span>
                </div>
                <p className="text-sm text-navy/90 mt-1 whitespace-pre-wrap">{a.notes}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
