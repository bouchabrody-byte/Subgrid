export type PackKind = "free" | "paid" | "bundle";

export type PackItem = {
  id: string;
  name: string;
  kind: PackKind;
  priceLabel: string;
  compareAtPriceLabel?: string;
  badge?: string;
  bpm: string;
  contents: string;
  blurb: string;
  previewUrl: string | null;
  downloadUrl: string | null;
  checkoutUrl: string | null;
};

export const HOLIDAY_SALE_LABEL = "Holiday Sale";

export const packs: PackItem[] = [
  {
    id: "free-starter",
    name: "Tech House Essentials (Free Starter Pack)",
    kind: "free",
    priceLabel: "$0 (Free)",
    bpm: "128 BPM",
    contents: "22 24-bit WAVs · 5 MIDIs",
    blurb: "A tight starter kit of club drums, bass one-shots, and MIDI ideas for a first Tech House session.",
    previewUrl: "/audio/previews/free-starter.mp3",
    downloadUrl: "/packs/subgrid-free-starter-pack.zip",
    checkoutUrl: null,
  },
  {
    id: "tech-house",
    name: "Tech House Vol. 1",
    kind: "paid",
    priceLabel: "$10",
    compareAtPriceLabel: "$19",
    badge: "Flagship",
    bpm: "128 BPM",
    contents: "60 24-bit WAVs · 14 MIDIs",
    blurb: "Bouncy Chris Lake / Odd Mob club weapons: punchy drums, rubber bass, and ready-to-drop hooks.",
    previewUrl: "/audio/previews/tech-house-vol1-preview-v3.mp3",
    downloadUrl: null,
    checkoutUrl: "https://subgridtools.gumroad.com/l/okqwnd",
  },
  {
    id: "afro-house",
    name: "Afro House Vol. 1",
    kind: "paid",
    priceLabel: "$10",
    compareAtPriceLabel: "$19",
    bpm: "120–122 BPM",
    contents: "44 24-bit WAVs · 13 MIDIs",
    blurb: "Organic percussion, log drums, bouncy groovy club house.",
    previewUrl: "/audio/previews/afro-house-vol1-preview-v3.mp3",
    downloadUrl: null,
    checkoutUrl: "https://subgridtools.gumroad.com/l/enxesi",
  },
  {
    id: "latin-house",
    name: "Latin House Vol. 1",
    kind: "paid",
    priceLabel: "$10",
    compareAtPriceLabel: "$19",
    bpm: "124–126 BPM",
    contents: "42 24-bit WAVs · 9 MIDIs",
    blurb: "Timbales, congas, brass/piano stabs, rolling basslines.",
    previewUrl: "/audio/previews/latin-house-vol1-preview-v3.mp3",
    downloadUrl: null,
    checkoutUrl: "https://subgridtools.gumroad.com/l/hfbef",
  },
  {
    id: "bass-house",
    name: "Bass House Vol. 1",
    kind: "paid",
    priceLabel: "$10",
    compareAtPriceLabel: "$24",
    bpm: "128 BPM",
    contents: "50 24-bit WAVs · 13 MIDIs",
    blurb: "Heavy FM/wobble basslines, festival drums, build risers.",
    previewUrl: "/audio/previews/bass-house-vol1-preview-v4.mp3",
    downloadUrl: null,
    checkoutUrl: "https://subgridtools.gumroad.com/l/vryqhz",
  },
  {
    id: "all-4-bundle",
    name: "All-4 Producer Bundle",
    kind: "bundle",
    priceLabel: "$29",
    compareAtPriceLabel: "$49",
    badge: "Save $11",
    bpm: "120–128 BPM",
    contents: "196 WAVs · 49 MIDIs",
    blurb: "Includes Tech House, Afro House, Latin House & Bass House Vol. 1.",
    previewUrl: null,
    downloadUrl: null,
    checkoutUrl: "https://subgridtools.gumroad.com/l/ypqrpq",
  },
];

export function packById(id: string): PackItem | undefined {
  return packs.find((pack) => pack.id === id);
}
