import { getCurrentUser } from "@/lib/auth";
import { getPeopleList, getCustomerList, getBooks } from "@/lib/queries";
import ListFilterBar from "@/components/ListFilterBar";
import ContactsInfiniteList from "@/components/ContactsInfiniteList";
import CustomersInfiniteList from "@/components/CustomersInfiniteList";
import QueryControls from "@/components/QueryControls";

export default async function QueryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const user = (await getCurrentUser())!;
  const books = await getBooks();
  const on = sp.on === "customers" ? "customers" : "contacts";
  const days = sp.days ? Number(sp.days) : 30;

  const commonFilters = {
    search: sp.q,
    region: sp.region,
    book: sp.book,
    sort: (sp.sort as "oldest" | "newest") ?? "newest",
    staleDays: days,
    limit: 40,
    offset: 0,
  };

  const peopleResult = on === "contacts" ? await getPeopleList(user, commonFilters) : null;
  const customerResult = on === "customers" ? await getCustomerList(user, commonFilters) : null;

  return (
    <div>
      <h1 className="text-2xl mb-1">Who hasn't been contacted</h1>
      <p className="text-muted-foreground text-sm mb-3">
        {on === "contacts"
          ? "People in your assigned books with no dated visit in the window below."
          : "Customers in your assigned books with no dated visit in the window below."}
      </p>

      <QueryControls on={on} days={days} />

      <ListFilterBar isAdmin={user.accessRole === "admin"} books={books} showUnassignedRegion />

      {on === "contacts" && peopleResult && (
        <ContactsInfiniteList initialRows={peopleResult.rows} initialTotal={peopleResult.total} books={books} />
      )}
      {on === "customers" && customerResult && (
        <CustomersInfiniteList initialRows={customerResult.rows} initialTotal={customerResult.total} books={books} />
      )}
    </div>
  );
}
