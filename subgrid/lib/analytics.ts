import { affiliateIds } from "@/data/affiliates";
import { LINK_HUB_ITEMS, linkHubById, linkHubTarget, linkHubTrackUrl } from "@/data/links";
import { packById } from "@/data/packs";

export const TRACKED_PATHS = ["/", "/tools", "/packs", "/gear", "/music", "/links"] as const;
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

export const LINK_TARGETS: Record<string, string> = Object.fromEntries(
  LINK_HUB_ITEMS.map((item) => [item.id, linkHubTarget(item.id)]),
);

export const MUSIC_CLICKS: Record<string, { target: string; url: string }> = {
  "madness-spotify": {
    target: "music:madness-spotify",
    url: "https://open.spotify.com/track/0tuXnorDJq2v1PLNohtzAy",
  },
  "madness-apple": {
    target: "music:madness-apple",
    url: "https://music.apple.com/us/album/madness/6852030673?i=6852030674",
  },
  "in-my-mind-spotify": {
    target: "music:in-my-mind-spotify",
    url: "https://open.spotify.com/track/1u05H16ClYp544O1cVsMKv",
  },
  "in-my-mind-apple": {
    target: "music:in-my-mind-apple",
    url: "https://music.apple.com/us/album/in-my-mind/6852064405?i=6852064406",
  },
};

export const MUSIC_TARGETS: Record<string, string> = Object.fromEntries(
  Object.entries(MUSIC_CLICKS).map(([id, item]) => [id, item.target]),
);

export type ClickCategory = "pack" | "affiliate" | "link" | "music";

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
  const category =
    input.category === "pack" ||
    input.category === "affiliate" ||
    input.category === "link" ||
    input.category === "music"
      ? input.category
      : null;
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

  if (category === "link" || target.startsWith("link:")) {
    const linkId = target.startsWith("link:") ? target.slice("link:".length) : itemId;
    const item = linkHubById(linkId);
    const mapped = item ? LINK_TARGETS[item.id] : null;
    if (!item || !mapped) return null;
    if (category && category !== "link") return null;
    return { category: "link", target: mapped, itemId: item.id, url: linkHubTrackUrl(item) };
  }

  if (category === "music" || target.startsWith("music:")) {
    const musicId = target.startsWith("music:") ? target.slice("music:".length) : itemId;
    const item = MUSIC_CLICKS[musicId];
    if (!item) return null;
    if (category && category !== "music") return null;
    return { category: "music", target: item.target, itemId: musicId, url: item.url };
  }

  const affiliateId = target.startsWith("affiliate:") ? target.slice("affiliate:".length) : itemId;
  const mapped = affiliateTarget(affiliateId);
  if (!mapped) return null;
  if (category && category !== "affiliate") return null;
  return { category: "affiliate", target: mapped, itemId: affiliateId, url: null };
}
