import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getBooks, bookName } from "@/lib/queries";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { signOutAction } from "@/app/actions/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  if (user.status === "pending") {
    return <HoldScreen title="Waiting on approval" message="An admin needs to approve your account and assign you a sales book before you can open the call book." />;
  }
  if (user.status === "disabled") {
    return <HoldScreen title="Access removed" message="Your access to Callbook has been turned off. Reach out to an admin if this seems wrong." />;
  }

  const books = await getBooks();
  const bookLabel =
    user.accessRole === "admin"
      ? "Company book — all customers and contacts"
      : user.repCodes.length
      ? `On: ${user.repCodes.map((c) => bookName(books, c)).join(", ")}`
      : "No book assigned yet";

  return (
    <div className="min-h-dvh flex flex-col">
      <Header bookLabel={bookLabel} lastPull={null} />
      <BottomNav isAdmin={user.accessRole === "admin"} />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pb-20 md:pb-8 pt-4">{children}</main>
    </div>
  );
}

function HoldScreen({ title, message }: { title: string; message: string }) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-6 text-center">
      <div className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-heading font-bold text-xl mb-4">
        EV
      </div>
      <h1 className="text-2xl font-heading text-navy mb-2">{title}</h1>
      <p className="text-muted-foreground max-w-sm mb-6">{message}</p>
      <form action={signOutAction}>
        <button className="btn-outline">Sign out</button>
      </form>
    </div>
  );
}
