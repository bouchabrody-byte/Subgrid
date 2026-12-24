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

  if (!allow(`visit:${clientKey(request)}`, 5, 10 * 60 * 1000)) {
    return Response.json({ ok: true, counted: false });
  }

  try {
    await sql(
      "insert into page_visits (day, count) values ((now() at time zone 'utc')::date, 1) on conflict (day) do update set count = page_visits.count + 1",
    );
    return Response.json({ ok: true, counted: true });
  } catch {
    return Response.json({ ok: false, error: "Could not record visit." }, { status: 500 });
  }
}
