"use server";

import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getBooks, bookName } from "@/lib/queries";
import { revalidatePath } from "next/cache";

async function requireApproved() {
  const user = await getCurrentUser();
  if (!user || user.status !== "approved") throw new Error("Not authorized");
  return user;
}

async function requireAdmin() {
  const user = await requireApproved();
  if (user.accessRole !== "admin") throw new Error("Admins only");
  return user;
}

export async function reassignCustomerAction(
  accountNumber: string,
  data: { repCode: string | null; region: string }
) {
  await requireAdmin();
  const books = await getBooks();
  await db
    .update(schema.customers)
    .set({
      assignedRepCode: data.repCode,
      assignedRepName: data.repCode ? bookName(books, data.repCode) : null,
      region: data.region,
      updatedAt: new Date(),
    })
    .where(eq(schema.customers.accountNumber, accountNumber));

  revalidatePath(`/customers/${accountNumber}`);
  revalidatePath("/customers");
  revalidatePath("/contacts");
  return { ok: true };
}

export async function setCustomerFollowUpAction(
  accountNumber: string,
  data: { followUpOn: string | null; cadenceDays: number }
) {
  await requireApproved();
  await db
    .update(schema.customers)
    .set({ followUpOn: data.followUpOn, cadenceDays: data.cadenceDays, updatedAt: new Date() })
    .where(eq(schema.customers.accountNumber, accountNumber));

  revalidatePath(`/customers/${accountNumber}`);
  return { ok: true };
}
