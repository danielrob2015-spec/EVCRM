import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  getCustomerDetail,
  getCustomerContacts,
  getCustomerActivities,
  getBooks,
  bookName,
} from "@/lib/queries";
import { customerTitle, mapsHref, visitKindLabel } from "@/lib/format";
import { daysSince, formatDate } from "@/lib/dates";
import LogVisitButton from "@/components/LogVisitButton";
import ReassignCustomerForm from "@/components/ReassignCustomerForm";
import FollowUpForm from "@/components/FollowUpForm";
import { setCustomerFollowUpAction } from "@/app/actions/customers";

export default async function CustomerDetailPage({ params }: { params: Promise<{ account: string }> }) {
  const { account } = await params;
  const user = (await getCurrentUser())!;
  const customer = await getCustomerDetail(user, account);
  if (!customer) notFound();

  const books = await getBooks();
  const [contacts, activities] = await Promise.all([
    getCustomerContacts(account),
    getCustomerActivities(account),
  ]);

  const title = customerTitle(customer.name, customer.city);
  const days = daysSince(customer.last_contact_date);
  const bookLabel = bookName(books, customer.assigned_rep_code);

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl">{title}</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Account #{customer.account_number} · {customer.region} · {bookLabel ?? "Unassigned"}
        </p>
        <span className={`${days === null || days >= 30 ? "badge-danger" : days >= 14 ? "badge-warn" : "badge-ok"} mt-2`}>
          {days === null ? "No dated visit" : `${days} days since last contact`}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <a href={mapsHref(customer.name, customer.city, customer.state)} target="_blank" className="btn-outline">
          <MapPin size={16} /> Maps
        </a>
        <LogVisitButton
          accountNumber={customer.account_number}
          customerName={customer.name}
          existingPeople={contacts.map((c) => c.name)}
        />
      </div>

      {user.accessRole === "admin" && (
        <ReassignCustomerForm
          accountNumber={customer.account_number}
          currentRepCode={customer.assigned_rep_code}
          currentRegion={customer.region}
          books={books}
        />
      )}

      <FollowUpForm
        currentFollowUpOn={customer.follow_up_on}
        currentCadence={customer.cadence_days}
        onSave={async (data) => {
          "use server";
          return setCustomerFollowUpAction(customer.account_number, data);
        }}
      />

      <div>
        <h3 className="font-heading font-semibold text-navy text-sm mb-2">Contacts</h3>
        {contacts.length === 0 ? (
          <p className="text-muted-foreground text-sm">No contacts on file for this location.</p>
        ) : (
          <div className="card divide-y divide-border">
            {contacts.map((c) => (
              <Link key={c.id} href={`/contacts/${c.id}`} className="flex items-center justify-between p-3 hover:bg-muted/50">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-navy truncate">{c.name}</div>
                  {c.job_title && <div className="text-xs text-muted-foreground truncate">{c.job_title}</div>}
                </div>
                <span className="text-xs text-muted-foreground shrink-0 ml-2 text-right">
                  {c.last_contact_kind ? visitKindLabel(c.last_contact_kind) : "No dated visit"}
                  <br />
                  {formatDate(c.last_contact_date)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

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
                {a.people_met && <p className="text-xs text-muted-foreground mt-1">With: {a.people_met}</p>}
                <p className="text-sm text-navy/90 mt-1 whitespace-pre-wrap">{a.notes}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
