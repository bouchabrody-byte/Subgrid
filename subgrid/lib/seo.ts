import type { Metadata } from "next";

export const SITE_ORIGIN = "https://subgridtools.com";

export const PUBLIC_PATHS = ["/", "/tools", "/packs", "/gear", "/music", "/links"] as const;

const OG_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: "SUBGRID",
} as const;

export function publicUrl(path: (typeof PUBLIC_PATHS)[number]): string {
  return path === "/" ? SITE_ORIGIN : `${SITE_ORIGIN}${path}`;
}

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: (typeof PUBLIC_PATHS)[number];
}): Metadata {
  const url = publicUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "SUBGRID",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og.jpg"],
    },
  };
}
