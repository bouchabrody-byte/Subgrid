import type { Metadata } from "next";
import localFont from "next/font/local";
import { ClubAudioProvider } from "@/components/club/ClubAudioProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { VisitTracker } from "@/components/VisitTracker";
import "./globals.css";

const plexSans = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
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
      <body className={`${plexSans.variable} ${plexMono.variable} antialiased`}>
        <VisitTracker />
        <ClubAudioProvider>
          <SiteHeader />
          <div className="shell">{children}</div>
          <SiteFooter />
        </ClubAudioProvider>
      </body>
    </html>
  );
}
