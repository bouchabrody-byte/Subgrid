export type LinkHubItem = {
  id: string;
  href: string;
  label: string;
  detail?: string;
  external: boolean;
  featured?: boolean;
};

export type LinkHubGroup = {
  id: string;
  label?: string;
  items: LinkHubItem[];
};

export type LinkHubSection = {
  id: string;
  title: string;
  groups: LinkHubGroup[];
};

export const SITE_ORIGIN = "https://subgridtools.com";
export const SUPPORT_EMAIL = "subgridhq@gmail.com";
export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}`;

export const LINK_HUB_SUPPORT: LinkHubItem = {
  id: "support",
  href: SUPPORT_MAILTO,
  label: "Support",
  detail: "Need help with a pack or order?",
  external: false,
};

export const LINK_HUB_SECTIONS: LinkHubSection[] = [
  {
    id: "tools",
    title: "Tools & Packs",
    groups: [
      {
        id: "tools-main",
        items: [
          {
            id: "packs",
            href: "/packs",
            label: "Holiday Sale Sample Packs",
            detail: "$10 each / $29 All-4 Bundle",
            external: false,
            featured: true,
          },
          {
            id: "tools",
            href: "/tools",
            label: "Free Tech House Producer Toolkit",
            external: false,
          },
          {
            id: "pro",
            href: "https://subgridtools.gumroad.com/l/pro",
            label: "SUBGRID Pro",
            detail: "$7/mo monthly club packs + racks",
            external: true,
          },
          {
            id: "gear",
            href: "/gear",
            label: "Recommended Studio Gear",
            external: false,
          },
          {
            id: "distrokid",
            href: "https://distrokid.com/vip/seven/14484103",
            label: "DistroKid — 7% Off Distribution",
            detail: "Release peak-time club tracks to Spotify & Apple Music",
            external: true,
          },
          {
            id: "home",
            href: "/",
            label: "SUBGRID Main Site",
            external: false,
          },
        ],
      },
    ],
  },
  {
    id: "music",
    title: "Music (SUBGRID)",
    groups: [
      {
        id: "music-main",
        items: [
          {
            id: "music",
            href: "/music",
            label: "Releases & Music Hub",
            external: false,
          },
          {
            id: "spotify",
            href: "https://open.spotify.com/artist/6Ay2LSnsiCwOckZYesLMX9",
            label: "Spotify",
            external: true,
          },
          {
            id: "apple-music",
            href: "https://music.apple.com/us/artist/subgrid/6851980633",
            label: "Apple Music",
            external: true,
          },
          {
            id: "soundcloud",
            href: "https://soundcloud.com/subgridmusic",
            label: "SoundCloud",
            external: true,
          },
          {
            id: "youtube",
            href: "https://www.youtube.com/@subgridmusic",
            label: "YouTube",
            external: true,
          },
        ],
      },
    ],
  },
  {
    id: "socials",
    title: "Socials",
    groups: [
      {
        id: "socials-tools",
        label: "Tools",
        items: [
          {
            id: "instagram-tools",
            href: "https://www.instagram.com/subgridtools/",
            label: "Instagram",
            detail: "@subgridtools",
            external: true,
          },
          {
            id: "tiktok-tools",
            href: "https://www.tiktok.com/@subgrid",
            label: "TikTok",
            detail: "@subgrid",
            external: true,
          },
          {
            id: "x-tools",
            href: "https://x.com/Subgridtools",
            label: "X",
            detail: "@Subgridtools",
            external: true,
          },
          {
            id: "reddit-tools",
            href: "https://www.reddit.com/user/subgridtools/",
            label: "Reddit",
            detail: "u/subgridtools",
            external: true,
          },
        ],
      },
      {
        id: "socials-music",
        label: "Music",
        items: [
          {
            id: "instagram-music",
            href: "https://www.instagram.com/subgridmusic/",
            label: "Instagram",
            detail: "@subgridmusic",
            external: true,
          },
          {
            id: "tiktok-music",
            href: "https://www.tiktok.com/@subgridmusic4",
            label: "TikTok",
            detail: "@subgridmusic4",
            external: true,
          },
          {
            id: "x-music",
            href: "https://x.com/subgridmusic",
            label: "X",
            detail: "@subgridmusic",
            external: true,
          },
        ],
      },
    ],
  },
];

export const LINK_HUB_ITEMS: LinkHubItem[] = [
  ...LINK_HUB_SECTIONS.flatMap((section) => section.groups.flatMap((group) => group.items)),
  LINK_HUB_SUPPORT,
];

export function linkHubTarget(id: string): string {
  return `link:${id}`;
}

export function linkHubById(id: string): LinkHubItem | undefined {
  return LINK_HUB_ITEMS.find((item) => item.id === id);
}

export function linkHubTrackUrl(item: LinkHubItem): string {
  if (item.href.startsWith("https://") || item.href.startsWith("mailto:")) return item.href;
  if (item.href === "/") return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}${item.href}`;
}
