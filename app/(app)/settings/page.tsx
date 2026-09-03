import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getBooks, bookName } from "@/lib/queries";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import { signOutAction } from "@/app/actions/auth";

export default async function SettingsPage() {
  const user = (await getCurrentUser())!;
  const books = await getBooks();

  return (
    <div className="space-y-5 max-w-lg">
      <h1 className="text-2xl">Me</h1>

      <div className="card p-4 space-y-2">
        <Row label="Name" value={user.displayName} />
        <Row label="Email" value={user.email} />
        <Row label="Role" value={user.accessRole === "admin" ? "Admin" : "Rep"} />
        <Row
          label="Books"
          value={
            user.accessRole === "admin"
              ? "Company book"
              : user.repCodes.length
              ? user.repCodes.map((c) => bookName(books, c)).join(", ")
              : "None assigned"
          }
        />
      </div>

      {user.accessRole === "admin" && (
        <Link href="/team" className="btn-outline w-full">
          Go to Team
        </Link>
      )}

      <ChangePasswordForm forced={user.mustChangePassword} />

      <form action={signOutAction}>
        <button className="btn-danger w-full">Sign out</button>
      </form>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-navy">{value}</span>
    </div>
  );
}
