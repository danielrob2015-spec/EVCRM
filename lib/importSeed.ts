import { db, schema } from "@/db";
import { sql } from "drizzle-orm";
import seedData from "@/db/seed-data.json";

// Shared by the CLI seed script (db/seed.ts, run with `npm run db:seed`) and
// the in-app header Refresh button (app/actions/refresh.ts). Upserts the
// imported workbook data without ever overwriting something a person already
// edited in the app — see the comment in db/seed.ts for the exact rules.

type SeedCustomer = (typeof seedData.customers)[number];
type SeedPerson = (typeof seedData.people)[number];
type SeedActivity = (typeof seedData.activities)[number];

export async function runSeedImport() {
  let books = 0,
    customersInserted = 0,
    peopleInserted = 0,
    activitiesInserted = 0;

  for (const b of seedData.books) {
    await db
      .insert(schema.books)
      .values({ code: b.code, name: b.name, territory: b.territory })
      .onConflictDoUpdate({
        target: schema.books.code,
        set: { name: b.name, territory: b.territory },
      });
    books++;
  }

  for (const c of seedData.customers as SeedCustomer[]) {
    const res = await db
      .insert(schema.customers)
      .values({
        accountNumber: c.account_number,
        name: c.name,
        city: c.city,
        state: c.state,
        extra: c.extra,
        region: c.region,
        assignedRepCode: c.assigned_rep_code,
        assignedRepName: c.assigned_rep_name,
        cadenceDays: c.cadence_days,
      })
      .onConflictDoNothing({ target: schema.customers.accountNumber })
      .returning({ accountNumber: schema.customers.accountNumber });
    if (res.length) customersInserted++;
  }

  for (const p of seedData.people as SeedPerson[]) {
    if (!p.account_number) continue;
    const existing = await db.execute(sql`
      select id from people
      where account_number = ${p.account_number} and lower(name) = lower(${p.name})
      limit 1
    `);
    if (existing.length) continue;
    await db.insert(schema.people).values({
      accountNumber: p.account_number,
      name: p.name,
      source: p.source,
      jobTitle: p.job_title,
      phone: p.phone,
      email: p.email,
      repCodes: p.rep_codes,
      region: p.region,
      cadenceDays: p.cadence_days,
    });
    peopleInserted++;
  }

  for (const a of seedData.activities as SeedActivity[]) {
    const existing = await db.execute(sql`
      select id from activities
      where account_number = ${a.account_number} and source = 'spreadsheet' and notes = ${a.notes}
      limit 1
    `);
    if (existing.length) continue;

    const peopleMetDisplay = a.people_met.join(", ");
    const [row] = await db
      .insert(schema.activities)
      .values({
        accountNumber: a.account_number,
        authorCode: a.author_code,
        authorName: a.author_name,
        kind: a.kind,
        occurredOn: a.occurred_on,
        peopleMet: peopleMetDisplay,
        notes: a.notes,
        source: "spreadsheet",
      })
      .returning({ id: schema.activities.id });

    for (const name of a.people_met) {
      const match = await db.execute(sql`
        select id from people where account_number = ${a.account_number} and lower(name) = lower(${name}) limit 1
      `);
      if (match.length) {
        await db
          .insert(schema.activityPeople)
          .values({ activityId: row.id, personId: (match[0] as any).id })
          .onConflictDoNothing();
      }
    }
    activitiesInserted++;
  }

  return { books, customersInserted, peopleInserted, activitiesInserted };
}
