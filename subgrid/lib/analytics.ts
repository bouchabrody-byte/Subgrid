import { affiliateIds } from "@/data/affiliates";
import { packById } from "@/data/packs";

export const TRACKED_PATHS = ["/", "/tools", "/packs", "/gear", "/music"] as const;
export type TrackedPath = (typeof TRACKED_PATHS)[number];

export const PACK_TARGETS: Record<string, string> = {
  "tech-house": "pack:tech-house-vol-1",
  "afro-house": "pack:afro-house-vol-1",
  "latin-house": "pack:latin-house-vol-1",
  "bass-house": "pack:bass-house-vol-1",
  "all-4-bundle": "pack:bundle",
};

export const PRO_MEMBERSHIP_TARGET = "pro:membership";
export const PRO_MEMBERSHIP_URL = "https://subgridtools.gumroad.com/l/pro";

export type ClickCategory = "pack" | "affiliate";

export function isTrackedPath(value: string): value is TrackedPath {
  return (TRACKED_PATHS as readonly string[]).includes(value);
}

export function packTarget(packId: string): string | null {
  return PACK_TARGETS[packId] ?? null;
}

export function affiliateTarget(itemId: string): string | null {
  return affiliateIds.has(itemId) ? `affiliate:${itemId}` : null;
}

export function resolveClick(input: {
  target?: unknown;
  category?: unknown;
  itemId?: unknown;
}): { category: ClickCategory; target: string; itemId: string; url: string | null } | null {
  const target = typeof input.target === "string" ? input.target.trim() : "";
  const category = input.category === "pack" || input.category === "affiliate" ? input.category : null;
  const itemId = typeof input.itemId === "string" ? input.itemId.trim() : "";

  if (target === PRO_MEMBERSHIP_TARGET || itemId === PRO_MEMBERSHIP_TARGET) {
    if (category && category !== "pack") return null;
    return { category: "pack", target: PRO_MEMBERSHIP_TARGET, itemId: PRO_MEMBERSHIP_TARGET, url: PRO_MEMBERSHIP_URL };
  }

  if (category === "pack" || target.startsWith("pack:")) {
    const packId = Object.entries(PACK_TARGETS).find(([, value]) => value === target)?.[0] ?? itemId;
    const pack = packById(packId);
    const mapped = pack ? packTarget(pack.id) : null;
    if (!pack || !mapped || !pack.checkoutUrl) return null;
    if (category && category !== "pack") return null;
    return { category: "pack", target: mapped, itemId: pack.id, url: pack.checkoutUrl };
  }

  const affiliateId = target.startsWith("affiliate:") ? target.slice("affiliate:".length) : itemId;
  const mapped = affiliateTarget(affiliateId);
  if (!mapped) return null;
  if (category && category !== "affiliate") return null;
  return { category: "affiliate", target: mapped, itemId: affiliateId, url: null };
}
