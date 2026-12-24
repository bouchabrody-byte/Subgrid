import { affiliates } from "@/data/affiliates";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const signupRows = await sql<{ count: string | number }>("select count(*)::int as count from subscribers");
    const clickRows = await sql<{ item_id: string; count: string | number }>(
      "select item_id, count(*)::int as count from affiliate_clicks group by item_id",
    );

    const clicks: Record<string, number> = {};
    for (const item of affiliates) clicks[item.id] = 0;
    for (const row of clickRows) {
      if (row.item_id in clicks) clicks[row.item_id] = Number(row.count) || 0;
    }

    const clicksTotal = Object.values(clicks).reduce((sum, value) => sum + value, 0);

    return Response.json(
      {
        signups: Number(signupRows[0]?.count) || 0,
        clicks,
        clicksTotal,
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Stats are unavailable." }, { status: 500 });
  }
}
