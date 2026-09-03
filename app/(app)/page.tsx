import Link from "next/link";
import { Phone, CalendarClock } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getHomeData } from "@/lib/queries";
import { chicagoHeaderDate, daysSince, formatDate } from "@/lib/dates";
import { customerTitle, telHref, visitKindLabel } from "@/lib/format";
import StatCard from "@/components/StatCard";
import ContactMiniCard from "@/components/ContactMiniCard";
import LogVisitButton from "@/components/LogVisitButton";

export default async function HomePage() {
  const user = (await getCurrentUser())!;
  const data = await getHomeData(user);

  const hasNoBook = user.accessRole === "rep" && user.repCodes.length === 0;

  const nextUp =
    data.dueToday.find((p) => p.phone) ||
    data.overdue.find((p) => p.phone) ||
    data.dueToday[0] ||
    data.overdue[0] ||
    data.pastCadence[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-4xl">{chicagoHeaderDate()}</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {user.accessRole === "admin"
            ? "You're seeing the company book — every customer and contact."
            : user.repCodes.length
            ? `You're on ${user.repCodes.length > 1 ? "books" : "book"}: ${user.repCodes.join(", ")}.`
            : "You don't have a sales book yet."}
        </p>
      </div>

      {hasNoBook && (
        <div className="card p-5 text-center">
          <p className="text-navy font-semibold">No sales book assigned yet</p>
          <p className="text-muted-foreground text-sm mt-1">
            Ask an admin to put you on a book from the Team screen. You'll see your contacts and customers as soon as you're assigned.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Today" value={data.dueToday.length} tone="warn" href="/query?on=contacts" />
        <StatCard label="Overdue" value={data.overdue.length} tone="danger" href="/query?on=contacts" />
        <StatCard label="Due this week" value={data.dueThisWeek.length} href="/query?on=contacts" />
        <StatCard
          label="Past cadence"
          value={data.pastCadence.length}
          tone="danger"
          href="/query?on=contacts&days=30"
        />
      </div>

      {nextUp && (
        <div className="card p-4">
          <span className="text-xs font-semibold text-muted-foreground">Next up</span>
          <div className="flex items-center justify-between gap-3 mt-1.5">
            <div className="min-w-0">
              <Link href={`/contacts/${nextUp.id}`} className="font-heading font-semibold text-navy hover:underline">
                {nextUp.name}
              </Link>
              <div className="text-sm text-muted-foreground truncate">
                {customerTitle(nextUp.customer_name, nextUp.city)}
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              {nextUp.phone && (
                <a href={telHref(nextUp.phone)} className="btn-outline h-9 px-3 text-sm">
                  <Phone size={14} className="mr-1" /> Call
                </a>
              )}
              <LogVisitButton
                accountNumber={nextUp.account_number}
                customerName={nextUp.customer_name}
                defaultPersonName={nextUp.name}
                className="btn-primary h-9 px-3 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      <Section title="Overdue" people={data.overdue} emptyText="Nothing overdue. Nice." />
      <Section title="Due this week" people={data.dueThisWeek} emptyText="Nothing due this week." />
      <Section title="Past cadence" people={data.pastCadence.slice(0, 8)} emptyText="Everyone's within cadence." />

      <div>
        <h2 className="text-lg mb-2">Recent notes</h2>
        {data.recentActivities.length === 0 ? (
          <p className="text-muted-foreground text-sm">No visits logged yet.</p>
        ) : (
          <div className="space-y-2">
            {data.recentActivities.map((a) => (
              <div key={a.id} className="card p-3">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/customers/${a.account_number}`} className="font-semibold text-navy text-sm hover:underline truncate">
                    {customerTitle(a.customer_name, a.city)}
                  </Link>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {visitKindLabel(a.kind)} · {formatDate(a.occurred_on)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{a.notes}</p>
                <p className="text-xs text-muted-foreground mt-1">{a.author_name}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  people,
  emptyText,
}: {
  title: string;
  people: Awaited<ReturnType<typeof getHomeData>>["overdue"];
  emptyText: string;
}) {
  if (people.length === 0) {
    return (
      <div>
        <h2 className="text-lg mb-2">{title}</h2>
        <p className="text-muted-foreground text-sm">{emptyText}</p>
      </div>
    );
  }
  return (
    <div>
      <h2 className="text-lg mb-2">{title}</h2>
      <div className="grid md:grid-cols-2 gap-3">
        {people.map((p) => (
          <ContactMiniCard key={p.id} person={p} />
        ))}
      </div>
    </div>
  );
}
