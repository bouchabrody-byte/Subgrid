import type { Metadata } from "next";
import { LinksHub } from "@/components/links/LinksHub";

const title = "SUBGRID Links — Tools, Packs, Music & Socials";
const description =
  "Official SUBGRID links: Holiday Sale sample packs, free tech house toolkit, Pro membership, music, and socials.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://subgridtools.com/links" },
  openGraph: {
    title,
    description,
    url: "https://subgridtools.com/links",
    siteName: "SUBGRID",
    type: "website",
    images: [{ url: "https://subgridtools.com/og.jpg", width: 1200, height: 630, alt: "SUBGRID" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://subgridtools.com/og.jpg"],
  },
};

export default function LinksPage() {
  return <LinksHub />;
}
