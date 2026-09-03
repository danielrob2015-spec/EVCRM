import { getCurrentUser } from "@/lib/auth";
import { getCustomerList, getBooks } from "@/lib/queries";
import ListFilterBar from "@/components/ListFilterBar";
import CustomersInfiniteList from "@/components/CustomersInfiniteList";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const user = (await getCurrentUser())!;
  const books = await getBooks();

  const { rows, total } = await getCustomerList(user, {
    search: sp.q,
    region: sp.region,
    book: sp.book,
    sort: (sp.sort as "oldest" | "newest") ?? "newest",
    limit: 40,
    offset: 0,
  });

  return (
    <div>
      <h1 className="text-2xl mb-1">Customers</h1>
      <p className="text-muted-foreground text-sm mb-3">
        Locations in {user.accessRole === "admin" ? "the company book" : "your assigned books"}.
      </p>
      <ListFilterBar isAdmin={user.accessRole === "admin"} books={books} showUnassignedRegion />
      <CustomersInfiniteList initialRows={rows} initialTotal={total} books={books} />
    </div>
  );
}
