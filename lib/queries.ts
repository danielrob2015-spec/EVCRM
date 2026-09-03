import "server-only";
import { db } from "@/db";
import { sql } from "drizzle-orm";
import type { CurrentUser } from "./auth";
import { personVisibilityWhere, customerVisibilityWhere, unassignedCustomerWhere } from "./visibility";
import { chicagoToday, addDays } from "./dates";

export type BookRow = { code: string; name: string; territory: string };

let bookCache: BookRow[] | null = null;
export async function getBooks(): Promise<BookRow[]> {
  if (bookCache) return bookCache;
  const rows = await db.execute(sql`select code, name, territory from books order by name`);
  bookCache = rows as unknown as BookRow[];
  return bookCache;
}

export function bookName(books: BookRow[], code: string | null | undefined): string | null {
  if (!code) return null;
  return books.find((b) => b.code === code)?.name ?? code;
}

// ---------------------------------------------------------------------------
// Shared filter shape used by Contacts / Customers / Query screens
// ---------------------------------------------------------------------------
export type ListFilters = {
  search?: string;
  region?: string; // "All" | "Unassigned" | one of REGIONS
  book?: string; // "all" | "unassigned" | a rep code   (admin only; ignored for reps)
  customerAccount?: string; // Contacts: filter to one customer
  sort?: "oldest" | "newest";
  staleDays?: number; // Query mode: no dated visit within N days
  limit?: number;
  offset?: number;
};

function searchTokensToSql(search: string | undefined, haystack: ReturnType<typeof sql>) {
  if (!search || !search.trim()) return sql`true`;
  const tokens = search.trim().split(/\s+/).slice(0, 8);
  const clauses = tokens.map((t) => sql`${haystack} ILIKE ${"%" + t + "%"}`);
  return sql`(${sql.join(clauses, sql` AND `)})`;
}

// ---------------------------------------------------------------------------
// People (Contacts)
// ---------------------------------------------------------------------------
export type PersonRow = {
  id: string;
  account_number: string;
  name: string;
  job_title: string;
  phone: string;
  email: string;
  source: string;
  rep_codes: string[];
  person_region: string | null;
  cadence_days: number;
  follow_up_on: string | null;
  customer_name: string;
  city: string;
  state: string;
  customer_region: string;
  assigned_rep_code: string | null;
  assigned_rep_name: string | null;
  last_contact_date: string | null;
  last_contact_kind: string | null;
  note_count: number;
};

function personHaystack() {
  return sql`(
    people.name || ' ' || customers.name || ' ' || customers.city || ' ' ||
    people.email || ' ' || people.phone || ' ' || people.job_title || ' ' ||
    customers.account_number
  )`;
}

export async function getPeopleList(
  user: CurrentUser,
  f: ListFilters
): Promise<{ rows: PersonRow[]; total: number }> {
  const where: ReturnType<typeof sql>[] = [personVisibilityWhere(user)];
  where.push(searchTokensToSql(f.search, personHaystack()));

  if (f.region === "Unassigned" && user.accessRole === "admin") {
    where.push(sql`(
      jsonb_array_length(people.rep_codes) = 0 AND customers.assigned_rep_code IS NULL
    )`);
  } else if (f.region && f.region !== "All") {
    where.push(sql`COALESCE(people.region, customers.region) = ${f.region}`);
  }

  if (f.customerAccount) {
    where.push(sql`people.account_number = ${f.customerAccount}`);
  }

  if (f.staleDays !== undefined) {
    const cutoff = addDays(chicagoToday(), -f.staleDays);
    where.push(sql`(lc.occurred_on IS NULL OR lc.occurred_on < ${cutoff})`);
  }

  if (user.accessRole === "admin" && f.book && f.book !== "all") {
    if (f.book === "unassigned") {
      where.push(sql`(
        jsonb_array_length(people.rep_codes) = 0 AND customers.assigned_rep_code IS NULL
      )`);
    } else {
      where.push(sql`(
        (jsonb_array_length(people.rep_codes) > 0 AND people.rep_codes ? ${f.book})
        OR (jsonb_array_length(people.rep_codes) = 0 AND customers.assigned_rep_code = ${f.book})
      )`);
    }
  }

  const whereSql = sql.join(where, sql` AND `);
  const orderDir = f.sort === "oldest" ? sql`ASC` : sql`DESC`;
  const nullsPos = f.sort === "oldest" ? sql`NULLS FIRST` : sql`NULLS LAST`;
  const limit = f.limit ?? 40;
  const offset = f.offset ?? 0;

  const rows = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (ap.person_id) ap.person_id, a.occurred_on, a.kind
      FROM activity_people ap
      JOIN activities a ON a.id = ap.activity_id
      WHERE a.occurred_on IS NOT NULL
      ORDER BY ap.person_id, a.occurred_on DESC
    ),
    note_counts AS (
      SELECT ap.person_id, COUNT(*)::int n
      FROM activity_people ap
      GROUP BY ap.person_id
    )
    SELECT
      people.id, people.account_number, people.name, people.job_title, people.phone, people.email,
      people.source, people.rep_codes, people.region as person_region, people.cadence_days,
      people.follow_up_on::text as follow_up_on,
      customers.name as customer_name, customers.city, customers.state, customers.region as customer_region,
      customers.assigned_rep_code, customers.assigned_rep_name,
      lc.occurred_on::text as last_contact_date, lc.kind as last_contact_kind,
      COALESCE(nc.n,0) as note_count
    FROM people
    JOIN customers ON customers.account_number = people.account_number
    LEFT JOIN last_contact lc ON lc.person_id = people.id
    LEFT JOIN note_counts nc ON nc.person_id = people.id
    WHERE ${whereSql}
    ORDER BY lc.occurred_on ${orderDir} ${nullsPos}, people.name ASC
    LIMIT ${limit} OFFSET ${offset}
  `);

  const countRes = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (ap.person_id) ap.person_id, a.occurred_on, a.kind
      FROM activity_people ap
      JOIN activities a ON a.id = ap.activity_id
      WHERE a.occurred_on IS NOT NULL
      ORDER BY ap.person_id, a.occurred_on DESC
    )
    SELECT COUNT(*)::int as n
    FROM people
    JOIN customers ON customers.account_number = people.account_number
    LEFT JOIN last_contact lc ON lc.person_id = people.id
    WHERE ${whereSql}
  `);

  return {
    rows: rows as unknown as PersonRow[],
    total: (countRes[0] as any)?.n ?? 0,
  };
}

export async function getPersonDetail(user: CurrentUser, id: string) {
  const where = sql.join([personVisibilityWhere(user), sql`people.id = ${id}`], sql` AND `);
  const rows = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (ap.person_id) ap.person_id, a.occurred_on, a.kind
      FROM activity_people ap JOIN activities a ON a.id = ap.activity_id
      WHERE a.occurred_on IS NOT NULL
      ORDER BY ap.person_id, a.occurred_on DESC
    )
    SELECT people.*, people.follow_up_on::text as follow_up_on,
      customers.name as customer_name, customers.city, customers.state,
      customers.region as customer_region, customers.assigned_rep_code, customers.assigned_rep_name,
      customers.account_number as customer_account_number,
      lc.occurred_on::text as last_contact_date, lc.kind as last_contact_kind
    FROM people
    JOIN customers ON customers.account_number = people.account_number
    LEFT JOIN last_contact lc ON lc.person_id = people.id
    WHERE ${where}
    LIMIT 1
  `);
  return (rows[0] as any) ?? null;
}

/** Other people at the same company (for "Also at this company"). */
export async function getCompanyMates(user: CurrentUser, accountNumber: string, excludePersonId: string) {
  const where = sql.join(
    [personVisibilityWhere(user), sql`people.account_number = ${accountNumber}`, sql`people.id != ${excludePersonId}`],
    sql` AND `
  );
  const rows = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (ap.person_id) ap.person_id, a.occurred_on, a.kind
      FROM activity_people ap JOIN activities a ON a.id = ap.activity_id
      WHERE a.occurred_on IS NOT NULL
      ORDER BY ap.person_id, a.occurred_on DESC
    )
    SELECT people.id, people.name, people.job_title,
      lc.occurred_on::text as last_contact_date, lc.kind as last_contact_kind
    FROM people
    JOIN customers ON customers.account_number = people.account_number
    LEFT JOIN last_contact lc ON lc.person_id = people.id
    WHERE ${where}
    ORDER BY lc.occurred_on DESC NULLS LAST, people.name ASC
    LIMIT 25
  `);
  return rows as unknown as { id: string; name: string; job_title: string; last_contact_date: string | null; last_contact_kind: string | null }[];
}

export async function getPersonActivities(personId: string) {
  const rows = await db.execute(sql`
    SELECT a.id, a.kind, a.occurred_on::text as occurred_on, a.author_name, a.notes, a.source, a.people_met
    FROM activity_people ap
    JOIN activities a ON a.id = ap.activity_id
    WHERE ap.person_id = ${personId}
    ORDER BY a.occurred_on DESC NULLS LAST, a.created_at DESC
    LIMIT 100
  `);
  return rows as unknown as { id: string; kind: string; occurred_on: string | null; author_name: string; notes: string; source: string; people_met: string }[];
}

// ---------------------------------------------------------------------------
// Customers
// ---------------------------------------------------------------------------
export type CustomerRow = {
  account_number: string;
  name: string;
  city: string;
  state: string;
  extra: string;
  region: string;
  assigned_rep_code: string | null;
  assigned_rep_name: string | null;
  cadence_days: number;
  follow_up_on: string | null;
  last_contact_date: string | null;
  last_contact_kind: string | null;
};

function customerHaystack() {
  return sql`(customers.name || ' ' || customers.city || ' ' || customers.account_number)`;
}

export async function getCustomerList(
  user: CurrentUser,
  f: ListFilters
): Promise<{ rows: CustomerRow[]; total: number }> {
  const where: ReturnType<typeof sql>[] = [customerVisibilityWhere(user)];
  where.push(searchTokensToSql(f.search, customerHaystack()));

  if (f.region === "Unassigned" && user.accessRole === "admin") {
    where.push(unassignedCustomerWhere());
  } else if (f.region && f.region !== "All") {
    where.push(sql`customers.region = ${f.region}`);
  }

  if (user.accessRole === "admin" && f.book && f.book !== "all") {
    if (f.book === "unassigned") {
      where.push(unassignedCustomerWhere());
    } else {
      where.push(sql`customers.assigned_rep_code = ${f.book}`);
    }
  }

  if (f.staleDays !== undefined) {
    const cutoff = addDays(chicagoToday(), -f.staleDays);
    where.push(sql`(lc.occurred_on IS NULL OR lc.occurred_on < ${cutoff})`);
  }

  const whereSql = sql.join(where, sql` AND `);
  const orderDir = f.sort === "oldest" ? sql`ASC` : sql`DESC`;
  const nullsPos = f.sort === "oldest" ? sql`NULLS FIRST` : sql`NULLS LAST`;
  const limit = f.limit ?? 40;
  const offset = f.offset ?? 0;

  const rows = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (account_number) account_number, occurred_on, kind
      FROM activities
      WHERE occurred_on IS NOT NULL
      ORDER BY account_number, occurred_on DESC
    )
    SELECT customers.account_number, customers.name, customers.city, customers.state, customers.extra,
      customers.region, customers.assigned_rep_code, customers.assigned_rep_name, customers.cadence_days,
      customers.follow_up_on::text as follow_up_on,
      lc.occurred_on::text as last_contact_date, lc.kind as last_contact_kind
    FROM customers
    LEFT JOIN last_contact lc ON lc.account_number = customers.account_number
    WHERE ${whereSql}
    ORDER BY lc.occurred_on ${orderDir} ${nullsPos}, customers.name ASC
    LIMIT ${limit} OFFSET ${offset}
  `);

  const countRes = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (account_number) account_number, occurred_on, kind
      FROM activities
      WHERE occurred_on IS NOT NULL
      ORDER BY account_number, occurred_on DESC
    )
    SELECT COUNT(*)::int as n
    FROM customers
    LEFT JOIN last_contact lc ON lc.account_number = customers.account_number
    WHERE ${whereSql}
  `);
  return { rows: rows as unknown as CustomerRow[], total: (countRes[0] as any)?.n ?? 0 };
}

export async function getCustomerDetail(user: CurrentUser, accountNumber: string) {
  const where = sql.join(
    [customerVisibilityWhere(user), sql`customers.account_number = ${accountNumber}`],
    sql` AND `
  );
  const rows = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (account_number) account_number, occurred_on, kind
      FROM activities WHERE occurred_on IS NOT NULL
      ORDER BY account_number, occurred_on DESC
    )
    SELECT customers.*, customers.follow_up_on::text as follow_up_on,
      lc.occurred_on::text as last_contact_date, lc.kind as last_contact_kind
    FROM customers
    LEFT JOIN last_contact lc ON lc.account_number = customers.account_number
    WHERE ${where}
    LIMIT 1
  `);
  return (rows[0] as any) ?? null;
}

export async function getCustomerContacts(accountNumber: string) {
  const rows = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (ap.person_id) ap.person_id, a.occurred_on, a.kind
      FROM activity_people ap JOIN activities a ON a.id = ap.activity_id
      WHERE a.occurred_on IS NOT NULL
      ORDER BY ap.person_id, a.occurred_on DESC
    )
    SELECT people.id, people.name, people.job_title,
      lc.occurred_on::text as last_contact_date, lc.kind as last_contact_kind
    FROM people
    LEFT JOIN last_contact lc ON lc.person_id = people.id
    WHERE people.account_number = ${accountNumber}
    ORDER BY lc.occurred_on DESC NULLS LAST, people.name ASC
  `);
  return rows as unknown as { id: string; name: string; job_title: string; last_contact_date: string | null; last_contact_kind: string | null }[];
}

export async function getCustomerActivities(accountNumber: string) {
  const rows = await db.execute(sql`
    SELECT id, kind, occurred_on::text as occurred_on, author_name, notes, source, people_met
    FROM activities
    WHERE account_number = ${accountNumber}
    ORDER BY occurred_on DESC NULLS LAST, created_at DESC
    LIMIT 200
  `);
  return rows as unknown as { id: string; kind: string; occurred_on: string | null; author_name: string; notes: string; source: string; people_met: string }[];
}

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------
export async function getHomeData(user: CurrentUser) {
  const where = sql.join([personVisibilityWhere(user)], sql` AND `);
  const today = chicagoToday();
  const weekEnd = addDays(today, 7);

  const rows = await db.execute(sql`
    WITH last_contact AS (
      SELECT DISTINCT ON (ap.person_id) ap.person_id, a.occurred_on, a.kind
      FROM activity_people ap JOIN activities a ON a.id = ap.activity_id
      WHERE a.occurred_on IS NOT NULL
      ORDER BY ap.person_id, a.occurred_on DESC
    )
    SELECT
      people.id, people.account_number, people.name, people.job_title, people.phone, people.email,
      people.cadence_days, people.follow_up_on::text as follow_up_on,
      customers.name as customer_name, customers.city, customers.state, customers.region as customer_region,
      customers.assigned_rep_code, customers.assigned_rep_name,
      lc.occurred_on::text as last_contact_date, lc.kind as last_contact_kind
    FROM people
    JOIN customers ON customers.account_number = people.account_number
    LEFT JOIN last_contact lc ON lc.person_id = people.id
    WHERE ${where}
  `);

  const all = rows as unknown as (PersonRow & { follow_up_on: string | null })[];

  const dueToday = all.filter((p) => p.follow_up_on === today);
  const overdue = all.filter((p) => p.follow_up_on && p.follow_up_on < today);
  const dueThisWeek = all.filter((p) => p.follow_up_on && p.follow_up_on > today && p.follow_up_on <= weekEnd);
  const pastCadence = all.filter((p) => {
    if (!p.last_contact_date) return true;
    const days = Math.round(
      (new Date(today).getTime() - new Date(p.last_contact_date).getTime()) / 86400000
    );
    return days >= (p.cadence_days || 30);
  });

  const recentActivities = await db.execute(sql`
    SELECT a.id, a.kind, a.occurred_on::text as occurred_on, a.author_name, a.notes, a.account_number,
      customers.name as customer_name, customers.city
    FROM activities a
    JOIN customers ON customers.account_number = a.account_number
    WHERE ${customerVisibilityWhere(user)}
    ORDER BY a.created_at DESC
    LIMIT 8
  `);

  return {
    dueToday,
    overdue,
    dueThisWeek,
    pastCadence,
    recentActivities: recentActivities as unknown as {
      id: string; kind: string; occurred_on: string | null; author_name: string; notes: string;
      account_number: string; customer_name: string; city: string;
    }[],
  };
}
