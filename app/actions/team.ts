"use server";

import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { getCurrentUser, generateTempPassword, hashPassword, invalidateAllSessions } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.status !== "approved" || user.accessRole !== "admin") {
    throw new Error("Admins only");
  }
  return user;
}

export async function listTeamAction() {
  await requireAdmin();
  return db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      displayName: schema.users.displayName,
      accessRole: schema.users.accessRole,
      status: schema.users.status,
      repCodes: schema.users.repCodes,
      createdAt: schema.users.createdAt,
    })
    .from(schema.users)
    .orderBy(schema.users.createdAt);
}

export async function approveUserAction(userId: string) {
  await requireAdmin();
  await db.update(schema.users).set({ status: "approved" }).where(eq(schema.users.id, userId));
  revalidatePath("/team");
  return { ok: true };
}

export async function disableUserAction(userId: string) {
  await requireAdmin();
  await db.update(schema.users).set({ status: "disabled" }).where(eq(schema.users.id, userId));
  await invalidateAllSessions(userId);
  revalidatePath("/team");
  return { ok: true };
}

export async function restoreUserAction(userId: string) {
  await requireAdmin();
  await db.update(schema.users).set({ status: "approved" }).where(eq(schema.users.id, userId));
  revalidatePath("/team");
  return { ok: true };
}

export async function setRoleAction(userId: string, role: "admin" | "rep") {
  await requireAdmin();
  await db.update(schema.users).set({ accessRole: role }).where(eq(schema.users.id, userId));
  revalidatePath("/team");
  return { ok: true };
}

export async function setUserBooksAction(userId: string, repCodes: string[]) {
  await requireAdmin();
  await db.update(schema.users).set({ repCodes }).where(eq(schema.users.id, userId));
  revalidatePath("/team");
  return { ok: true };
}

export async function generateTempPasswordAction(userId: string) {
  const admin = await requireAdmin();
  const tempPassword = generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);
  await db
    .update(schema.users)
    .set({ passwordHash, mustChangePassword: true })
    .where(eq(schema.users.id, userId));
  await invalidateAllSessions(userId);
  revalidatePath("/team");
  return { ok: true, tempPassword };
}
