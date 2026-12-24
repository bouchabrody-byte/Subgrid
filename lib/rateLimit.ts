type Bucket = { count: number; resetAt: number };

const buckets = (globalThis as unknown as { subgridRate?: Map<string, Bucket> }).subgridRate ??
  new Map<string, Bucket>();
(globalThis as unknown as { subgridRate?: Map<string, Bucket> }).subgridRate = buckets;

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

export function allow(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export function tooLarge(request: Request, maxBytes = 2048): boolean {
  const length = Number(request.headers.get("content-length") ?? "0");
  return Number.isFinite(length) && length > maxBytes;
}
