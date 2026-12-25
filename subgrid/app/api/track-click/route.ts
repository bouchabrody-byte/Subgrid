import { affiliateById } from "@/data/affiliates";
import { packById } from "@/data/packs";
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
    return Response.json({ ok: false, error: "Send a JSON body with an item id." }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const itemId = typeof record.itemId === "string" ? record.itemId.trim() : "";
  const item = affiliateById(itemId);
  const pack = item ? undefined : packById(itemId);
  const trackedId = item?.id ?? pack?.id;
  const url = item ? safeHttpsUrl(item.url) : pack?.checkoutUrl ? safeHttpsUrl(pack.checkoutUrl) : null;
  if (!trackedId || !url) {
    return Response.json({ ok: false, error: "Unknown gear item." }, { status: 400 });
  }

  try {
    await sql("insert into affiliate_clicks (item_id) values ($1)", [trackedId]);
    return Response.json({ ok: true, url });
  } catch {
    return Response.json({ ok: false, error: "Could not record that click.", url }, { status: 500 });
  }
}
