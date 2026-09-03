"use server";

import { db, schema } from "@/db";
import { eq, sql } from "drizzle-orm";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export type AuthResult = { error?: string };

export async function signUpAction(_prev: AuthResult, formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const displayName = String(formData.get("displayName") || "").trim();

  if (!email || !password || !displayName) {
    return { error: "Fill in your name, email, and a password." };
  }
  if (password.length < 6) {
    return { error: "Password needs to be at least 6 characters." };
  }

  const existing = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  if (existing.length) {
    return { error: "An account with that email already exists. Sign in instead." };
  }

  const countRows = await db.execute(sql`select count(*)::int as count from users`);
  const isFirstUser = ((countRows[0] as any)?.count ?? 0) === 0;

  const passwordHash = await hashPassword(password);
  const [user] = await db
    .insert(schema.users)
    .values({
      email,
      passwordHash,
      displayName,
      accessRole: isFirstUser ? "admin" : "rep",
      status: isFirstUser ? "approved" : "pending",
      repCodes: [],
    })
    .returning({ id: schema.users.id });

  await createSession(user.id);
  redirect("/");
}

export async function signInAction(_prev: AuthResult, formData: FormData): Promise<AuthResult> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  const rows = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
  const user = rows[0];
  if (!user) return { error: "No account with that email." };

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return { error: "Wrong password." };

  await createSession(user.id);
  redirect("/");
}

export async function signOutAction() {
  await destroySession();
  revalidatePath("/");
  redirect("/login");
}
