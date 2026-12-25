import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const signupRows = await sql<{ count: string | number }>("select count(*)::int as count from subscribers");
    const signups = Number(signupRows[0]?.count) || 0;
    return Response.json({ signups }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Stats are unavailable." }, { status: 500 });
  }
}
