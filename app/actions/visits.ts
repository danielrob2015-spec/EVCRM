"use server";

import { db, schema } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { chicagoToday, addDays } from "@/lib/dates";
import { getBooks, bookName } from "@/lib/queries";
import { sql, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type LogVisitInput = {
  accountNumber: string;
  kind: "in_person" | "phone" | "email";
  occurredOn: string; // YYYY-MM-DD
  peopleNames: string[]; // existing or brand-new names, comma-split already
  notes: string;
  setFollowUp: boolean;
  followUpOn?: string;
  cadenceDays?: number;
};

export async function logVisitAction(input: LogVisitInput) {
  const user = await getCurrentUser();
  if (!user || user.status !== "approved") {
    return { error: "You need to be signed in and approved to log a visit." };
  }
  if (!input.notes || input.notes.trim().length < 3) {
    return { error: "Add a few words about what was discussed." };
  }

  const books = await getBooks();
  const authorCode = user.repCodes[0] ?? null;
  const authorName = authorCode ? bookName(books, authorCode) ?? user.displayName : user.displayName;

  const cleanNames = Array.from(
    new Set(input.peopleNames.map((n) => n.trim()).filter(Boolean))
  );

  const [activity] = await db
    .insert(schema.activities)
    .values({
      accountNumber: input.accountNumber,
      userId: user.id,
      authorCode,
      authorName,
      kind: input.kind,
      occurredOn: input.occurredOn || null,
      peopleMet: cleanNames.join(", "),
      notes: input.notes.trim(),
      source: "app",
    })
    .returning({ id: schema.activities.id });

  for (const name of cleanNames) {
    let personId: string;
    const existing = await db.execute(sql`
      select id from people where account_number = ${input.accountNumber} and lower(name) = lower(${name}) limit 1
    `);
    if (existing.length) {
      personId = (existing[0] as any).id;
    } else {
      const [created] = await db
        .insert(schema.people)
        .values({ accountNumber: input.accountNumber, name, source: "app" })
        .returning({ id: schema.people.id });
      personId = created.id;
    }

    await db.insert(schema.activityPeople).values({ activityId: activity.id, personId }).onConflictDoNothing();

    if (input.setFollowUp && input.followUpOn) {
      await db
        .update(schema.people)
        .set({ followUpOn: input.followUpOn, updatedAt: new Date() })
        .where(eq(schema.people.id, personId));
    }
  }

  revalidatePath("/");
  revalidatePath("/contacts");
  revalidatePath("/customers");
  revalidatePath(`/customers/${input.accountNumber}`);

  return { ok: true };
}
