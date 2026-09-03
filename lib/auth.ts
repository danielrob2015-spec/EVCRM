import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import crypto from "crypto";

const SESSION_COOKIE = "callbook_session";
const SESSION_DAYS = 30;

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

function newToken() {
  return crypto.randomBytes(32).toString("hex");
}

export async function createSession(userId: string) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(schema.sessions).values({ id: token, userId, expiresAt });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return token;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await db.delete(schema.sessions).where(eq(schema.sessions.id, token));
  }
  store.delete(SESSION_COOKIE);
}

/** Invalidate every session for a user (used by the admin temp-password flow). */
export async function invalidateAllSessions(userId: string) {
  await db.delete(schema.sessions).where(eq(schema.sessions.userId, userId));
}

export type CurrentUser = {
  id: string;
  email: string;
  displayName: string;
  accessRole: "admin" | "rep";
  status: "pending" | "approved" | "disabled";
  repCodes: string[];
  mustChangePassword: boolean;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const rows = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      displayName: schema.users.displayName,
      accessRole: schema.users.accessRole,
      status: schema.users.status,
      repCodes: schema.users.repCodes,
      mustChangePassword: schema.users.mustChangePassword,
      expiresAt: schema.sessions.expiresAt,
    })
    .from(schema.sessions)
    .innerJoin(schema.users, eq(schema.sessions.userId, schema.users.id))
    .where(eq(schema.sessions.id, token))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt.getTime() < Date.now()) {
    await db.delete(schema.sessions).where(eq(schema.sessions.id, token));
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    accessRole: row.accessRole as "admin" | "rep",
    status: row.status as "pending" | "approved" | "disabled",
    repCodes: (row.repCodes as string[]) ?? [],
    mustChangePassword: row.mustChangePassword,
  };
}

/** Generates a temp password like Ev-4G7K-P2QX */
export function generateTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous chars
  const block = () =>
    Array.from({ length: 4 }, () => chars[crypto.randomInt(chars.length)]).join("");
  return `Ev-${block()}-${block()}`;
}
