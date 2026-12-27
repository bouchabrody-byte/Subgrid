/**
 * SUBGRID affiliate wall.
 *
 * Swap `url` for your real affiliate links. Keep `id` stable — click tracking
 * keys off it. Only https URLs are served.
 *
 * These starter URLs point at the official product pages so the wall works
 * before you have affiliate accounts. Replace them when your links are ready.
 */

export type AffiliateItem = {
  id: string;
  name: string;
  maker: string;
  category: "synth" | "drums" | "samples" | "mix" | "daw" | "monitors" | "distribution";
  blurb: string;
  url: string;
};

export const affiliates: AffiliateItem[] = [
  {
    id: "serum",
    name: "Serum 2",
    maker: "Xfer Records",
    category: "synth",
    blurb: "Wavetable workhorse for rolling basses, metallic stabs, and Tech House leads.",
    url: "https://xferrecords.com/products/serum-2",
  },
  {
    id: "kick-2",
    name: "Kick 3",
    maker: "Sonic Academy",
    category: "drums",
    blurb: "Design a kick with a locked fundamental so the sub and the drum share one key.",
    url: "https://www.sonicacademy.com/products/kick-3",
  },
  {
    id: "splice",
    name: "Splice",
    maker: "Splice",
    category: "samples",
    blurb: "Tech house drums, vocal chops, and perc loops when you need a fresh groove fast.",
    url: "https://splice.com",
  },
  {
    id: "pro-q",
    name: "Pro-Q 4",
    maker: "FabFilter",
    category: "mix",
    blurb: "Surgical EQ for kick/sub crossovers, mono low end, and harsh hat control.",
    url: "https://www.fabfilter.com/products/pro-q-4-equalizer-plug-in",
  },
  {
    id: "ableton-live",
    name: "Ableton Live",
    maker: "Ableton",
    category: "daw",
    blurb:
      "The session view, locators, and devices this toolkit is written against. Save 20% on Live 12 now and get a free upgrade to Live 13.",
    url: "https://www.ableton.com/live/",
  },
  {
    id: "ableton-packs",
    name: "Ableton Packs",
    maker: "Ableton",
    category: "samples",
    blurb: "Official Live packs for drums, racks, and club-ready instrument chains.",
    url: "https://www.ableton.com/packs/",
  },
  {
    id: "vintage-verb",
    name: "Valhalla VintageVerb",
    maker: "Valhalla DSP",
    category: "mix",
    blurb: "Short rooms and plates that stay out of the kick when pre-delay is tempo-locked.",
    url: "https://valhalladsp.com/shop/reverb/valhalla-vintage-verb/",
  },
  {
    id: "echoboy",
    name: "EchoBoy",
    maker: "Soundtoys",
    category: "mix",
    blurb: "Tempo delays and throws for vocal hooks without washing the groove.",
    url: "https://www.soundtoys.com/product/echoboy/",
  },
  {
    id: "hs8",
    name: "HS8 monitors",
    maker: "Yamaha",
    category: "monitors",
    blurb: "An honest nearfield check for kick weight before the track hits a club system.",
    url: "https://usa.yamaha.com/products/proaudio/speakers/hs_series/index.html",
  },
  {
    id: "distrokid",
    name: "DistroKid",
    maker: "DistroKid",
    category: "distribution",
    blurb: "Upload peak-time club tech house to Spotify, Apple Music, and the rest of the stores. This referral takes 7% off DistroKid.",
    url: "https://distrokid.com/vip/seven/14484103",
  },
];

export const affiliateIds = new Set(affiliates.map((item) => item.id));

export function affiliateById(id: string): AffiliateItem | undefined {
  return affiliates.find((item) => item.id === id);
}
