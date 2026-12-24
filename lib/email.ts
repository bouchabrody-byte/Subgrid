const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 5 || email.length > 254) return null;
  if (!EMAIL_PATTERN.test(email)) return null;
  return email;
}

export const INTENTS = ["pack", "pro", "both"] as const;
export type Intent = (typeof INTENTS)[number];

export function normalizeIntent(value: unknown): Intent {
  if (value === "pack" || value === "pro" || value === "both") return value;
  return "both";
}
