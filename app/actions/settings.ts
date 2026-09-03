"use server";

import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";

export async function changePasswordAction(currentPassword: string, newPassword: string) {
  const user = await getCurrentUser();
  if (!user) return { error: "Not signed in." };
  if (newPassword.length < 6) return { error: "New password needs to be at least 6 characters." };

  const rows = await db.select().from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  const dbUser = rows[0];
  if (!dbUser) return { error: "Account not found." };

  const ok = await verifyPassword(currentPassword, dbUser.passwordHash);
  if (!ok) return { error: "Current password is wrong." };

  const passwordHash = await hashPassword(newPassword);
  await db
    .update(schema.users)
    .set({ passwordHash, mustChangePassword: false })
    .where(eq(schema.users.id, user.id));

  return { ok: true };
}
