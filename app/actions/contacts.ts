"use server";

import { db, schema } from "@/db";
import { eq, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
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

export async function updateContactDetailsAction(
  personId: string,
  data: { name: string; jobTitle: string; phone: string; email: string }
) {
  await requireApproved();
  if (!data.name.trim()) return { error: "Name can't be blank." };

  await db
    .update(schema.people)
    .set({
      name: data.name.trim(),
      jobTitle: data.jobTitle.trim(),
      phone: data.phone.trim(),
      email: data.email.trim(),
      updatedAt: new Date(),
    })
    .where(eq(schema.people.id, personId));

  revalidatePath(`/contacts/${personId}`);
  revalidatePath("/contacts");
  return { ok: true };
}

export async function setPersonFollowUpAction(
  personId: string,
  data: { followUpOn: string | null; cadenceDays: number }
) {
  await requireApproved();
  await db
    .update(schema.people)
    .set({ followUpOn: data.followUpOn, cadenceDays: data.cadenceDays, updatedAt: new Date() })
    .where(eq(schema.people.id, personId));

  revalidatePath(`/contacts/${personId}`);
  revalidatePath("/");
  return { ok: true };
}

export async function reassignPersonAction(
  personId: string,
  data: { repCode: string | null; region: string | null }
) {
  await requireAdmin();
  await db
    .update(schema.people)
    .set({
      repCodes: data.repCode ? [data.repCode] : [],
      region: data.region,
      updatedAt: new Date(),
    })
    .where(eq(schema.people.id, personId));

  revalidatePath(`/contacts/${personId}`);
  revalidatePath("/contacts");
  revalidatePath("/customers");
  return { ok: true };
}

export async function bulkAssignRegionAction(personIds: string[], region: string) {
  await requireAdmin();
  if (personIds.length === 0) return { ok: true };
  const { inArray } = await import("drizzle-orm");
  await db
    .update(schema.people)
    .set({ region, updatedAt: new Date() })
    .where(inArray(schema.people.id, personIds));
  revalidatePath("/contacts");
  return { ok: true };
}
