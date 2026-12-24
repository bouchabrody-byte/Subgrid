import { affiliates } from "@/data/affiliates";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function round4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

export async function GET() {
  try {
    const [signupRows, clickRows] = await Promise.all([
      sql<{ count: string | number }>("select count(*)::int as count from subscribers"),
      sql<{ item_id: string; count: string | number }>(
        "select item_id, count(*)::int as count from affiliate_clicks group by item_id",
      ),
    ]);

    const clicks: Record<string, number> = {};
    for (const item of affiliates) clicks[item.id] = 0;
    for (const row of clickRows) {
      if (row.item_id in clicks) clicks[row.item_id] = Number(row.count) || 0;
    }

    const signups = Number(signupRows[0]?.count) || 0;
    const clicksTotal = Object.values(clicks).reduce((sum, value) => sum + value, 0);

    let visits = 0;
    try {
      const visitRows = await sql<{ count: string | number }>(
        "select coalesce(sum(count), 0)::int as count from page_visits",
      );
      visits = Number(visitRows[0]?.count) || 0;
    } catch {
      visits = 0;
    }

    return Response.json(
      {
        signups,
        clicks,
        clicksTotal,
        visits,
        signupRate: visits > 0 ? round4(signups / visits) : null,
        ctr: visits > 0 ? round4(clicksTotal / visits) : null,
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Stats are unavailable." }, { status: 500 });
  }
}
