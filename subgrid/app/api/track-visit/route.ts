import { isTrackedPath } from "@/lib/analytics";
import { sql } from "@/lib/db";
import { allow, clientKey, tooLarge } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BOT_UA =
  /(bot|crawl|spider|slurp|headless|preview|lighthouse|facebookexternalhit|curl|wget|python-requests)/i;

export async function POST(request: Request) {
  if (tooLarge(request)) {
    return Response.json({ ok: false, error: "Request is too large." }, { status: 413 });
  }

  const userAgent = request.headers.get("user-agent") ?? "";
  if (BOT_UA.test(userAgent)) {
    return Response.json({ ok: true, counted: false });
  }

  if (!allow(`visit:${clientKey(request)}`, 30, 10 * 60 * 1000)) {
    return Response.json({ ok: true, counted: false });
  }

  let path = "/";
  try {
    const text = await request.text();
    if (text) {
      const body = JSON.parse(text) as { path?: unknown };
      if (typeof body.path === "string") path = body.path;
    }
  } catch {
    return Response.json({ ok: false, error: "Send a JSON body with a path." }, { status: 400 });
  }

  if (!isTrackedPath(path)) {
    return Response.json({ ok: false, error: "Unknown path." }, { status: 400 });
  }

  try {
    await sql(
      "insert into page_visits (day, count) values ((now() at time zone 'utc')::date, 1) on conflict (day) do update set count = page_visits.count + 1",
    );
    await sql(
      "insert into page_visit_routes (day, path, count) values ((now() at time zone 'utc')::date, $1, 1) on conflict (day, path) do update set count = page_visit_routes.count + 1",
      [path],
    );
    return Response.json({ ok: true, counted: true });
  } catch {
    return Response.json({ ok: false, error: "Could not record visit." }, { status: 500 });
  }
}
