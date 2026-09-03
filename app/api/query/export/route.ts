import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPeopleList, getCustomerList } from "@/lib/queries";
import { daysSince } from "@/lib/dates";

function csvEscape(v: string | number | null | undefined): string {
  const s = v === null || v === undefined ? "" : String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.status !== "approved") {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const on = sp.get("on") === "customers" ? "customers" : "contacts";
  const days = sp.get("days") ? Number(sp.get("days")) : 30;
  const filters = {
    search: sp.get("q") ?? undefined,
    region: sp.get("region") ?? undefined,
    book: sp.get("book") ?? undefined,
    sort: (sp.get("sort") as "oldest" | "newest") ?? "newest",
    staleDays: days,
    limit: 5000,
    offset: 0,
  };

  let header: string[];
  let lines: string[];

  if (on === "contacts") {
    const { rows } = await getPeopleList(user, filters);
    header = ["Name", "Customer", "City", "State", "Region", "Book", "Last visit", "Days since", "Phone", "Email", "Title", "Account"];
    lines = rows.map((p) =>
      [
        p.name,
        p.customer_name,
        p.city,
        p.state,
        p.person_region || p.customer_region,
        p.rep_codes?.length ? p.rep_codes[0] : p.assigned_rep_name ?? "",
        p.last_contact_date ?? "",
        daysSince(p.last_contact_date) ?? "",
        p.phone,
        p.email,
        p.job_title,
        p.account_number,
      ]
        .map(csvEscape)
        .join(",")
    );
  } else {
    const { rows } = await getCustomerList(user, filters);
    header = ["Customer", "City", "State", "Region", "Book", "Last visit", "Days since", "Account"];
    lines = rows.map((c) =>
      [
        c.name,
        c.city,
        c.state,
        c.region,
        c.assigned_rep_name ?? "",
        c.last_contact_date ?? "",
        daysSince(c.last_contact_date) ?? "",
        c.account_number,
      ]
        .map(csvEscape)
        .join(",")
    );
  }

  const bom = "\uFEFF";
  const csv = bom + [header.join(","), ...lines].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="callbook-${on}-${days}days.csv"`,
    },
  });
}
