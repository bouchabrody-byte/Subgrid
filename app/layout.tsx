import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "SUBGRID — Tech House BPM, Delay & Ableton Live 12 Toolkit",
  description:
    "Free tech house producer toolkit: BPM to ms and Hz, club reverb times, kick and sub frequency map, Ableton Live 12 arrangement locators, and a club-readiness mixdown checklist.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta property="og:title" content="SUBGRID" />
        <meta
          property="og:description"
          content="Dark tech house toolkit for BPM timing, kick and sub tuning, Ableton Live 12 arrangement, and club-ready mixdown."
        />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="SUBGRID" />
        <meta name="twitter:image" content="/og.jpg" />
      </head>
      <body className={`${plexSans.variable} ${plexMono.variable} antialiased`}>{children}</body>
    </html>
  );
}
