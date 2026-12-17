# Callbook — Energy Valves field sales CRM

A mobile-first call book for Energy Valves outside sales reps, built from your
real contact/notes workbook (`EV_Contacts_26August2026.xlsx`).

**Stack:** Next.js 15 (App Router, Server Actions) · TypeScript · Postgres
(Drizzle ORM) · Tailwind · email/password auth with revocable sessions.

---

## 1. What's real vs. what's a stand-in

- **1,027 customers**, **~3,600 linked contacts**, and **24 dated field
  notes** were parsed directly out of your workbook (`Contacts` and
  `EVAllNotesResults` tabs) — see `scripts/build_seed.py` for the exact
  parsing/assignment logic, and `db/seed-data.json` for the output.
- Your workbook has far fewer dated visit notes (24) than the original spec
  assumed (734) — that's just what's in the file. Everything else (customer
  count, contact count) matches the real data closely.
- Region assignment uses city→region and state→region lookup tables I built
  from your data (`scripts/build_seed.py`), plus the note authors and each
  rep's listed territory, per the assignment rules. **~337 customers stay
  unassigned** because Oklahoma, Southeast, Marcellus/Utica, Central Texas,
  and Golden Triangle aren't covered by any rep's listed territory — sort by
  book → Unassigned as an admin and bulk-reassign whatever you want.
- ~13 of 1,027 company strings didn't parse a clean city/state (mostly
  starred parent companies with no location, or unusual formatting) — they
  seeded with an empty city/state and region "Other." Fixable from the
  Customers admin reassign form.

## 2. Run it

**Requirements:** Node 18+, a Postgres database (a free
[Neon](https://neon.tech) project takes about a minute to set up).

```bash
npm install
cp .env.example .env
# edit .env: paste your DATABASE_URL, and a random SESSION_SECRET
#   openssl rand -base64 32   →  paste as SESSION_SECRET

npm run db:push      # creates all tables from db/schema.ts
npm run db:seed      # imports the 1,027 customers / contacts / notes

npm run dev           # http://localhost:3000
```

The seed script is **safe to re-run** — it upserts and never overwrites
anything edited in the app (see `lib/importSeed.ts`). The header's Refresh
button calls the same logic live.

## 3. Try it

1. Sign up at `/login` with any email — **the first account created becomes
   admin and is auto-approved.**
2. Create a second account in an incognito window — it lands on "Waiting on
   approval."
3. As admin, go to **Team**, approve the second account, and check a book
   for them (e.g. Collin Plummer / 1012). Confirm they can't see Brady's or
   Bud's customers.
4. As admin, open **Customers**, filter book → Unassigned, pick one, and
   reassign it to a rep + region.
5. Open a contact, log a visit (Phone, today, a note), and watch Home's
   "Recent notes" and the days-since badge update.
6. Go to **Query**, switch to Customers, set 90 days, and hit Export — you
   get a UTF-8-BOM CSV.
7. On a phone-width browser (390px), confirm the bottom tab bar, sticky
   search, and no horizontal scroll.

## 4. Project layout

```
db/schema.ts           Drizzle schema — users, sessions, books, customers,
                        people, activities, activity_people
db/seed-data.json       Parsed output of your workbook (customers/people/
                        activities), regenerable via scripts/build_seed.py
db/seed.ts               CLI seed entry point (npm run db:seed)
lib/importSeed.ts        Shared upsert logic (CLI seed + in-app Refresh)
lib/auth.ts               Sessions, password hashing, temp passwords
lib/visibility.ts         The section-7 override rules as SQL predicates
lib/queries.ts             All visibility-aware data fetches
app/(app)/                 Authenticated screens (Home, Contacts, Customers,
                            Query, Team, Settings) behind the pending/
                            disabled gate in app/(app)/layout.tsx
app/actions/                Server Actions for every mutation
app/api/                    JSON pagination + CSV export endpoints
components/                  UI — cards, filter bar, log-visit dialog, forms
scripts/build_seed.py        The workbook → seed-data.json pipeline
```

## 5. What I'd extend first

Roughly in priority order:

1. **True infinite scroll polish.** It works (IntersectionObserver + a
   JSON API), but there's no scroll-position restoration when navigating
   back from a detail page — worth adding if reps bounce in and out of long
   lists a lot.
2. **"Last pull" timestamp on the header Refresh button.** Currently shows
   nothing; store a `last_pull_at` value (a `settings` table with one row,
   or just the max `createdAt` across recently-inserted rows) and surface it.
3. **Region auto-claim tuning.** The 55%/80% thresholds and the single-region-
   per-rep territory fallback are a reasonable first pass but you'll want to
   eyeball the ~337 unassigned customers and either tighten the rules or
   just bulk-reassign by hand — the admin tools for that are already there.
4. **Bulk region assign on the Contacts screen.** The action
   (`bulkAssignRegionAction`) exists but isn't wired to checkboxes in the UI
   yet — that's a components/ContactsInfiniteList.tsx change (add checkbox
   state + a toolbar) plus calling the existing action.
5. **Middleware-level auth redirect.** Right now every protected page checks
   `getCurrentUser()` itself via the `(app)` layout — fine functionally, but
   a `middleware.ts` doing the pending/disabled/role check once would be
   cleaner and slightly faster.
6. **Rate limiting / lockout on login.** No brute-force protection yet.
7. **Better fuzzy company matching in the seed importer.** A handful of
   notes-only companies that weren't in the Contacts tab get created as
   bare records with just a name — worth a closer look if you add more
   note-taking without contacts.

## 6. Known simplifications

- Search is token-AND over a concatenated string (name + company + city +
  phone + email + title), not a full-text index — fine at this scale (a few
  thousand rows), would want `pg_trgm` or similar past ~50k rows.
- CSV export caps at 5,000 rows per pull (`app/api/query/export/route.ts`) —
  raise `filters.limit` if you ever need more.
- No email sending (invites, password reset) — the temp-password flow on
  Team is the only account-recovery path right now, matching the spec.

## 7. Claude design skills

Installed with the Vercel `skills` tool (`--copy`, project-level, pinned in
`skills-lock.json`; `npx skills install` restores them). `DESIGN.md` at the
root is the brand brief and wins over any skill's defaults.

- **Impeccable**: design commands and detector rules. Runs offline (see
  `.claude/settings.json`); never sign in to its paid tier.
- **Hallmark** (`/hallmark <prompt>`, `/hallmark redesign <path>`,
  `/hallmark audit <path>`): builds new pages and lints them against
  AI-looking patterns, contrast, focus and phone layout. The checker runs
  locally: `node .claude/skills/hallmark/scripts/sloplint.mjs <file> --render`
  (the `--render` browser pass needs `puppeteer-core` and Chrome; without them
  the static checks still run). Photos come from its list of openly licensed
  Wikimedia Commons images and are credited on the page.
  **Limits:** its paid image generator (`scripts/imagegen.mjs`, Together AI)
  stays off: `TOGETHER_API_KEY` is set empty in `.claude/settings.json`, and
  no key for it goes in this repo. Its edit-time hook (`install-hook.mjs`) is
  not installed.
