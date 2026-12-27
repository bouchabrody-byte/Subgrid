import { affiliateById } from "@/data/affiliates";
import { SUPPORT_MAILTO } from "@/data/links";
import { resolveClick } from "@/lib/analytics";
import { sql } from "@/lib/db";
import { allow, clientKey, tooLarge } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function safeHttpsUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function safeClickUrl(url: string): string | null {
  if (url === SUPPORT_MAILTO) return url;
  return safeHttpsUrl(url);
}

export async function POST(request: Request) {
  if (tooLarge(request)) {
    return Response.json({ ok: false, error: "Request is too large." }, { status: 413 });
  }
  if (!allow(`click:${clientKey(request)}`, 40, 60 * 1000)) {
    return Response.json({ ok: false, error: "Too many clicks. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    const text = await request.text();
    body = JSON.parse(text);
  } catch {
    return Response.json({ ok: false, error: "Send a JSON body with a click target." }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const resolved = resolveClick(record);
  const affiliate = resolved?.category === "affiliate" ? affiliateById(resolved.itemId) : undefined;
  const url =
    resolved?.category === "affiliate"
      ? affiliate
        ? safeHttpsUrl(affiliate.url)
        : null
      : resolved?.url
        ? safeClickUrl(resolved.url)
        : null;
  if (!resolved || !url) {
    return Response.json({ ok: false, error: "Unknown click target." }, { status: 400 });
  }

  try {
    await sql("insert into affiliate_clicks (item_id, category, target) values ($1, $2, $3)", [
      resolved.itemId,
      resolved.category,
      resolved.target,
    ]);
    return Response.json({ ok: true, url });
  } catch {
    return Response.json({ ok: false, error: "Could not record that click.", url }, { status: 500 });
  }
}
