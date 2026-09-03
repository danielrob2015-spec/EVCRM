import "server-only";
import { sql, type SQL } from "drizzle-orm";
import type { CurrentUser } from "./auth";

/**
 * Visibility rules (spec section 7):
 *
 * A rep sees a PERSON if:
 *   - person.rep_codes is non-empty  -> only if it overlaps the login's books (override)
 *   - person.rep_codes is empty      -> only if customer.assigned_rep_code is one of the login's books
 *
 * A rep sees a CUSTOMER if:
 *   - customer.assigned_rep_code is one of the login's books, OR
 *   - any person at that customer is overridden onto one of the login's books
 *
 * Admins see everything. These helpers return a SQL boolean expression to
 * AND into a WHERE clause; for admins they return `sql\`true\``.
 */

export function personVisibilityWhere(user: CurrentUser): SQL {
  if (user.accessRole === "admin") return sql`true`;
  const codes = user.repCodes.length ? user.repCodes : ["__none__"];
  return sql`(
    (jsonb_array_length(people.rep_codes) > 0 AND people.rep_codes ?| array[${sql.join(
      codes.map((c) => sql`${c}`),
      sql`, `
    )}]::text[])
    OR
    (jsonb_array_length(people.rep_codes) = 0 AND customers.assigned_rep_code = ANY(array[${sql.join(
      codes.map((c) => sql`${c}`),
      sql`, `
    )}]::text[]))
  )`;
}

export function customerVisibilityWhere(user: CurrentUser): SQL {
  if (user.accessRole === "admin") return sql`true`;
  const codes = user.repCodes.length ? user.repCodes : ["__none__"];
  const codesArr = sql`array[${sql.join(
    codes.map((c) => sql`${c}`),
    sql`, `
  )}]::text[]`;
  return sql`(
    customers.assigned_rep_code = ANY(${codesArr})
    OR EXISTS (
      SELECT 1 FROM people p2
      WHERE p2.account_number = customers.account_number
        AND jsonb_array_length(p2.rep_codes) > 0
        AND p2.rep_codes ?| ${codesArr}
    )
  )`;
}

/** Admin-only "Unassigned" filter: no customer book AND no person override. */
export function unassignedCustomerWhere(): SQL {
  return sql`(
    customers.assigned_rep_code IS NULL
    AND NOT EXISTS (
      SELECT 1 FROM people p3
      WHERE p3.account_number = customers.account_number
        AND jsonb_array_length(p3.rep_codes) > 0
    )
  )`;
}
