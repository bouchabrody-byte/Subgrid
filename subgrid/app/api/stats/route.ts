import { affiliates } from "@/data/affiliates";
import { LINK_TARGETS, MUSIC_TARGETS, PACK_TARGETS, PRO_MEMBERSHIP_TARGET, TRACKED_PATHS } from "@/lib/analytics";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function emptyPaths(): Record<string, number> {
  return Object.fromEntries(TRACKED_PATHS.map((path) => [path, 0]));
}

function emptyTargets(): Record<string, number> {
  const targets: Record<string, number> = {};
  for (const target of Object.values(PACK_TARGETS)) targets[target] = 0;
  targets[PRO_MEMBERSHIP_TARGET] = 0;
  for (const item of affiliates) targets[`affiliate:${item.id}`] = 0;
  for (const target of Object.values(LINK_TARGETS)) targets[target] = 0;
  for (const target of Object.values(MUSIC_TARGETS)) targets[target] = 0;
  return targets;
}

function clickCategory(row: { category: string | null; target: string | null }): "pack" | "affiliate" | "link" | "music" {
  if (row.category === "music" || row.target?.startsWith("music:")) return "music";
  if (row.category === "link" || row.target?.startsWith("link:")) return "link";
  if (row.category === "pack" || row.target?.startsWith("pack:") || row.target?.startsWith("pro:")) return "pack";
  return "affiliate";
}

export async function GET() {
  try {
    const signupRows = await sql<{ count: string | number }>("select count(*)::int as count from subscribers");
    const signups = Number(signupRows[0]?.count) || 0;

    const visitTotalRows = await sql<{ count: string | number }>(
      "select coalesce(sum(count), 0)::int as count from page_visits",
    );
    const visitTodayRows = await sql<{ count: string | number }>(
      "select coalesce(sum(count), 0)::int as count from page_visits where day = (now() at time zone 'utc')::date",
    );
    const byPath = emptyPaths();
    try {
      const pathRows = await sql<{ path: string; count: string | number }>(
        "select path, coalesce(sum(count), 0)::int as count from page_visit_routes group by path",
      );
      for (const row of pathRows) {
        if (row.path in byPath) byPath[row.path] = Number(row.count) || 0;
      }
    } catch {
      /* route table is created by migration 003 */
    }

    const byTarget = emptyTargets();
    const byCategory = { pack: 0, affiliate: 0, link: 0, music: 0 };
    let clicksTotal = 0;
    let clicksToday = 0;
    try {
      const clickRows = await sql<{ category: string | null; target: string | null; item_id: string; count: string | number }>(
        "select category, target, item_id, count(*)::int as count from affiliate_clicks group by category, target, item_id",
      );
      for (const row of clickRows) {
        const count = Number(row.count) || 0;
        const category = clickCategory(row);
        const target =
          row.target ||
          (category === "pack"
            ? PACK_TARGETS[row.item_id]
            : category === "link"
              ? LINK_TARGETS[row.item_id]
              : category === "music"
                ? MUSIC_TARGETS[row.item_id]
                : `affiliate:${row.item_id}`) ||
          null;
        clicksTotal += count;
        byCategory[category] += count;
        if (target) byTarget[target] = (byTarget[target] ?? 0) + count;
      }
      const todayRows = await sql<{ count: string | number }>(
        "select count(*)::int as count from affiliate_clicks where created_at >= (now() at time zone 'utc')::date",
      );
      clicksToday = Number(todayRows[0]?.count) || 0;
    } catch {
      clicksTotal = 0;
    }

    return Response.json(
      {
        signups,
        visits: {
          total: Number(visitTotalRows[0]?.count) || 0,
          today: Number(visitTodayRows[0]?.count) || 0,
          byPath,
        },
        clicks: {
          total: clicksTotal,
          today: clicksToday,
          byCategory,
          byTarget,
        },
      },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Stats are unavailable." }, { status: 500 });
  }
}
