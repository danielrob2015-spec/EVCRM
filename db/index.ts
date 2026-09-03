import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env and fill in your Postgres connection string."
  );
}

// A single shared connection pool. Next.js dev mode hot-reloads modules, so
// stash the client on globalThis to avoid opening a new pool on every edit.
const globalForDb = globalThis as unknown as { _client?: postgres.Sql };

const client =
  globalForDb._client ??
  postgres(process.env.DATABASE_URL, { max: 10, prepare: false });

if (process.env.NODE_ENV !== "production") {
  globalForDb._client = client;
}

export const db = drizzle(client, { schema });
export { schema };
