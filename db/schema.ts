import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  uuid,
  date,
  primaryKey,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  accessRole: text("access_role").notNull().default("rep"), // 'admin' | 'rep'
  status: text("status").notNull().default("pending"), // 'pending' | 'approved' | 'disabled'
  repCodes: jsonb("rep_codes").notNull().default([]), // string[] of book codes this login can open
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(), // opaque random token, stored in the cookie
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

// ---------------------------------------------------------------------------
// Sales books (static reference list, but kept in a table so Team screens
// and future book management can read/write it like normal data)
// ---------------------------------------------------------------------------

export const books = pgTable("books", {
  code: text("code").primaryKey(),
  name: text("name").notNull(),
  territory: text("territory").notNull().default(""),
});

// ---------------------------------------------------------------------------
// Core CRM data
// ---------------------------------------------------------------------------

export const customers = pgTable("customers", {
  accountNumber: text("account_number").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull().default(""),
  state: text("state").notNull().default(""),
  extra: text("extra").notNull().default(""),
  region: text("region").notNull().default("Other"),
  assignedRepCode: text("assigned_rep_code"),
  assignedRepName: text("assigned_rep_name"),
  cadenceDays: integer("cadence_days").notNull().default(30),
  followUpOn: date("follow_up_on"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const people = pgTable("people", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountNumber: text("account_number")
    .notNull()
    .references(() => customers.accountNumber, { onDelete: "cascade" }),
  name: text("name").notNull(),
  source: text("source").notNull().default("contact"), // 'contact' | 'ioi' | 'app'
  jobTitle: text("job_title").notNull().default(""),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  repCodes: jsonb("rep_codes").notNull().default([]), // override books; empty = follow customer
  region: text("region"), // optional override
  cadenceDays: integer("cadence_days").notNull().default(30),
  followUpOn: date("follow_up_on"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const activities = pgTable("activities", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountNumber: text("account_number")
    .notNull()
    .references(() => customers.accountNumber, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  authorCode: text("author_code"),
  authorName: text("author_name").notNull().default(""),
  kind: text("kind").notNull().default("in_person"), // 'in_person' | 'phone' | 'email' | raw string
  occurredOn: date("occurred_on"), // nullable: undated field notes
  peopleMet: text("people_met").notNull().default(""), // comma-separated display names
  notes: text("notes").notNull(),
  source: text("source").notNull().default("app"), // 'spreadsheet' | 'app'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const activityPeople = pgTable(
  "activity_people",
  {
    activityId: uuid("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    personId: uuid("person_id")
      .notNull()
      .references(() => people.id, { onDelete: "cascade" }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.activityId, t.personId] }),
  })
);
