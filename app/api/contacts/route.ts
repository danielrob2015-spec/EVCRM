import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPeopleList } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.status !== "approved") return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const sp = req.nextUrl.searchParams;
  const offset = Number(sp.get("offset") ?? "0");
  const { rows, total } = await getPeopleList(user, {
    search: sp.get("q") ?? undefined,
    region: sp.get("region") ?? undefined,
    book: sp.get("book") ?? undefined,
    customerAccount: sp.get("customer") ?? undefined,
    sort: (sp.get("sort") as "oldest" | "newest") ?? "newest",
    staleDays: sp.get("days") ? Number(sp.get("days")) : undefined,
    limit: 40,
    offset,
  });
  return NextResponse.json({ rows, total });
}
