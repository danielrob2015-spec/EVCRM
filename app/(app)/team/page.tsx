import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getBooks } from "@/lib/queries";
import { listTeamAction } from "@/app/actions/team";
import TeamTable from "@/components/TeamTable";

export default async function TeamPage() {
  const user = await getCurrentUser();
  if (!user || user.accessRole !== "admin") redirect("/");

  const [members, books] = await Promise.all([listTeamAction(), getBooks()]);

  return (
    <div>
      <h1 className="text-2xl mb-1">Team</h1>
      <p className="text-muted-foreground text-sm mb-4">
        Approve teammates, assign the sales books they can open, and reset passwords.
      </p>
      <TeamTable members={members as any} books={books} currentUserId={user.id} />
    </div>
  );
}
