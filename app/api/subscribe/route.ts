import { sql } from "@/lib/db";
import { normalizeEmail, normalizeIntent } from "@/lib/email";
import { allow, clientKey, tooLarge } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (tooLarge(request)) {
    return Response.json({ ok: false, error: "Request is too large." }, { status: 413 });
  }
  if (!allow(`subscribe:${clientKey(request)}`, 8, 10 * 60 * 1000)) {
    return Response.json({ ok: false, error: "Too many attempts. Try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Send a JSON body with an email." }, { status: 400 });
  }

  const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const email = normalizeEmail(record.email);
  if (!email) {
    return Response.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }
  const intent = normalizeIntent(record.intent);

  try {
    const inserted = await sql<{ email: string }>(
      "insert into subscribers (email, intent) values ($1, $2) on conflict (email) do nothing returning email",
      [email, intent],
    );
    if (inserted.length === 0) {
      return Response.json({
        ok: true,
        status: "already",
        message: "You are already on the list. We will send the rack pack and Pro early access when they open.",
      });
    }
    return Response.json({
      ok: true,
      status: "subscribed",
      message: "You are on the list for the Dark Tech House Ableton 12 Rack & Template Pack and Pro early access.",
    });
  } catch {
    return Response.json({ ok: false, error: "Could not save that signup. Try again." }, { status: 500 });
  }
}
