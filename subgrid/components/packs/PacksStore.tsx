"use client";

import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";
import { AudioPreviewBar } from "@/components/AudioPreviewBar";
import { PageHeader } from "@/components/PageHeader";
import { useClub } from "@/components/club/ClubAudioProvider";
import { HOLIDAY_SALE_LABEL, packs, type PackItem } from "@/data/packs";
import { packTarget, PRO_MEMBERSHIP_TARGET } from "@/lib/analytics";
import { sendTracking } from "@/lib/beacon";

const PRO_DROPS = [
  {
    id: "pro-01",
    title: "Pro Drop 01 — Peak-Time Club Drums & Percussion",
    meta: "98 files · 78 WAVs · 18 MIDIs · 128–134 BPM",
    cover: "/pro/pro-01-cover.png",
    previewUrl: "/pro/pro-01-preview.mp3",
  },
  {
    id: "pro-02",
    title: "Pro Drop 02 — Club Basslines, Leads & MIDI",
    meta: "107 files · 66 WAVs · 24 MIDIs · 14 Serum Wavetables · 128–134 BPM",
    cover: "/pro/pro-02-cover.png",
    previewUrl: "/pro/pro-02-preview.mp3",
  },
] as const;

const PREVIEW_URLS = [
  ...PRO_DROPS.map((drop) => drop.previewUrl),
  ...packs.map((pack) => pack.previewUrl).filter((url): url is string => Boolean(url)),
];

export function PacksStore() {
  const club = useClub();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;
    const onTime = () => {
      setElapsed(audio.currentTime);
      setDuration(audio.duration || 0);
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    };
    const onEnded = () => {
      setPlayingId(null);
      setProgress(0);
      setElapsed(0);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("loadedmetadata", onTime);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("loadedmetadata", onTime);
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const probes = PREVIEW_URLS.map((url) => {
      const probe = new Audio();
      probe.preload = "metadata";
      const onMeta = () => {
        if (Number.isFinite(probe.duration) && probe.duration > 0) {
          setDurations((current) => ({ ...current, [url]: probe.duration }));
        }
      };
      probe.addEventListener("loadedmetadata", onMeta);
      probe.src = url;
      return () => {
        probe.removeEventListener("loadedmetadata", onMeta);
        probe.src = "";
      };
    });
    return () => probes.forEach((stop) => stop());
  }, []);

  useEffect(() => {
    if (club.isPlaying) {
      audioRef.current?.pause();
      setPlayingId(null);
    }
  }, [club.isPlaying]);

  async function togglePreview(id: string, previewUrl: string | null) {
    const audio = audioRef.current;
    if (!audio || !previewUrl) return;
    if (playingId === id) {
      audio.pause();
      setPlayingId(null);
      return;
    }
    if (club.isPlaying) club.pause();
    audio.pause();
    audio.src = previewUrl;
    try {
      await audio.play();
      setPlayingId(id);
    } catch {
      setPlayingId(null);
    }
  }

  async function seekPreview(id: string, previewUrl: string | null, ratio: number) {
    const audio = audioRef.current;
    if (!audio || !previewUrl) return;
    if (playingId !== id) {
      if (club.isPlaying) club.pause();
      audio.pause();
      audio.src = previewUrl;
      try {
        await audio.play();
        setPlayingId(id);
      } catch {
        setPlayingId(null);
        return;
      }
    }
    const length = audio.duration || durations[previewUrl] || 0;
    if (length > 0) audio.currentTime = Math.min(length, Math.max(0, ratio * length));
  }

  function triggerDownload(url: string) {
    const link = document.createElement("a");
    link.href = url;
    link.download = "subgrid-free-starter-pack.zip";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  const freePack = packs.find((pack) => pack.kind === "free");
  const paidPacks = packs.filter((pack) => pack.kind === "paid");
  const bundle = packs.find((pack) => pack.kind === "bundle");

  function previewState(id: string, previewUrl: string | null) {
    const known = previewUrl ? durations[previewUrl] ?? 0 : 0;
    const active = playingId === id;
    return {
      playing: active,
      progress: active ? progress : 0,
      elapsed: active ? elapsed : 0,
      duration: active ? duration || known : known,
    };
  }

  return (
    <div className="packs-page wrap page-enter">
      <PageHeader
        kicker="SAMPLE PACKS · HOLIDAY SALE"
        title="Sample Packs & Pro"
        lead="24-bit WAV drums, rolling basslines, MIDI, and Serum wavetables built for peak-time club sets. Vol. 1 packs are $10 and the All-4 Bundle is $29 for the holidays. Preview everything in your browser."
        actions={
          <div className="page-jump">
            <a href="#pro">Pro ($7/mo)</a>
            <a href="#free-starter">Free Starter</a>
            <a href="#standalone">Vol. 1 Packs</a>
            <a href="#all-4-bundle">All-4 Bundle</a>
          </div>
        }
      />

      <section className="pro-feature" id="pro">
        <div className="pro-feature__offer">
          <p className="kicker">MEMBERSHIP · MONTH 1 LIVE</p>
          <div className="pro-feature__title">
            <h2>SUBGRID Pro</h2>
            <span className="pro-feature__price">$7/mo</span>
          </div>
          <p className="pro-feature__sub">
            2 brand-new, member-exclusive club sample packs every month. Never recycled from standalone Vol. 1 packs.
          </p>
          <ul className="pro-feature__perks">
            <li>2 exclusive monthly drops (205 files in Month 1)</li>
            <li>144 24-bit WAV loops & one-shots</li>
            <li>42 MIDI patterns</li>
            <li>14 Serum 64×2048 morphing wavetables + 8 Serum patch recipes</li>
            <li>Ableton Live 12 workflow tools</li>
            <li>50% off standalone packs</li>
          </ul>
          <a
            className="btn-primary pro-feature__cta"
            href="https://subgridtools.gumroad.com/l/pro"
            target="_blank"
            rel="noopener"
            onClick={() => sendTracking("/api/track-click", { target: PRO_MEMBERSHIP_TARGET, category: "pack" })}
          >
            Join SUBGRID Pro — $7/mo →
          </a>
        </div>
        <div className="pro-drops">
          {PRO_DROPS.map((drop) => {
            const state = previewState(drop.id, drop.previewUrl);
            return (
              <article className="pro-drop" key={drop.id}>
                <Image src={drop.cover} alt={`${drop.title} cover`} width={84} height={84} />
                <div className="pro-drop__body">
                  <h3>{drop.title}</h3>
                  <p>{drop.meta}</p>
                </div>
                <AudioPreviewBar
                  id={drop.id}
                  label={drop.title}
                  accent="amber"
                  {...state}
                  onToggle={() => void togglePreview(drop.id, drop.previewUrl)}
                  onSeek={(ratio) => void seekPreview(drop.id, drop.previewUrl, ratio)}
                />
              </article>
            );
          })}
        </div>
      </section>

      {freePack ? (
        <section className="pack-free" id="free-starter">
          <div>
            <p className="kicker">
              FREE STARTER · {freePack.bpm} · {freePack.contents}
            </p>
            <h2>{freePack.name}</h2>
            <p>{freePack.blurb}</p>
            {freePack.previewUrl ? (
              <AudioPreviewBar
                id={freePack.id}
                label={freePack.name}
                {...previewState(freePack.id, freePack.previewUrl)}
                onToggle={() => void togglePreview(freePack.id, freePack.previewUrl)}
                onSeek={(ratio) => void seekPreview(freePack.id, freePack.previewUrl, ratio)}
              />
            ) : null}
          </div>
          <div>
            {unlocked && freePack.downloadUrl ? (
              <a className="btn-primary pack-card__cta" href={freePack.downloadUrl} download="subgrid-free-starter-pack.zip">
                Download free starter pack
              </a>
            ) : (
              <PackEmailForm
                idPrefix={`unlock-${freePack.id}`}
                buttonLabel="Unlock free download"
                onSuccess={() => {
                  setUnlocked(true);
                  if (freePack.downloadUrl) triggerDownload(freePack.downloadUrl);
                }}
              />
            )}
          </div>
        </section>
      ) : null}

      <section className="pack-standalone" id="standalone">
        <div className="pack-standalone__head">
          <div className="pack-standalone__kicker">
            <p className="kicker">STANDALONE VOLUMES</p>
            <span className="holiday-sale-pill">{HOLIDAY_SALE_LABEL}</span>
          </div>
          <p>Holiday pricing on every Vol. 1 pack. One-time purchase on Gumroad. Instant royalty-free download.</p>
        </div>
        <div className="packs-grid">
          {paidPacks.map((pack) => (
            <PackCard
              key={pack.id}
              pack={pack}
              {...previewState(pack.id, pack.previewUrl)}
              onTogglePreview={() => void togglePreview(pack.id, pack.previewUrl)}
              onSeek={(ratio) => void seekPreview(pack.id, pack.previewUrl, ratio)}
            />
          ))}
        </div>
      </section>

      {bundle ? (
        <section className="pack-bundle" id="all-4-bundle">
          <div>
            <div className="pack-bundle__kicker">
              <p className="kicker">BUNDLE · SAVE $11 · $40 VALUE</p>
              <span className="holiday-sale-pill">{HOLIDAY_SALE_LABEL}</span>
            </div>
            <h2>{bundle.name}</h2>
            <p>196 24-bit WAVs · 49 MIDIs — Includes Tech House, Afro House, Latin House & Bass House Vol. 1.</p>
            <div className="pack-bundle__tags">
              <span>Tech House Vol. 1</span>
              <span>Afro House Vol. 1</span>
              <span>Latin House Vol. 1</span>
              <span>Bass House Vol. 1</span>
            </div>
          </div>
          <div className="pack-bundle__buy">
            <p className="pack-bundle__was">
              <span className="sr-only">Original price </span>
              {bundle.compareAtPriceLabel ?? "$49"}
            </p>
            <p className="pack-bundle__now">
              <span className="sr-only">Holiday sale price </span>
              {bundle.priceLabel}
            </p>
            {bundle.checkoutUrl ? (
              <a
                className="btn-primary pack-card__cta"
                href={bundle.checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sendTracking("/api/track-click", { target: packTarget(bundle.id), category: "pack" })}
                onAuxClick={(event) => {
                  if (event.button === 1) sendTracking("/api/track-click", { target: packTarget(bundle.id), category: "pack" });
                }}
              >
                Get All 4 Packs — {bundle.priceLabel} →
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      <p className="pack-trust">
        <span>100% Royalty-Free</span>
        <span>24-Bit WAV + MIDI (Ableton, FL, Logic)</span>
        <span>Instant Gumroad Delivery</span>
      </p>
    </div>
  );
}

function PackPrice({ pack }: { pack: PackItem }) {
  return (
    <p className="pack-card__price">
      {pack.compareAtPriceLabel ? (
        <s className="pack-card__was">
          <span className="sr-only">Original price </span>
          {pack.compareAtPriceLabel}
        </s>
      ) : null}
      {pack.compareAtPriceLabel ? <span className="sr-only">Holiday sale price </span> : null}
      <span>{pack.priceLabel}</span>
    </p>
  );
}

function PackCard({
  pack,
  playing,
  progress,
  elapsed,
  duration,
  onTogglePreview,
  onSeek,
}: {
  pack: PackItem;
  playing: boolean;
  progress: number;
  elapsed: number;
  duration: number;
  onTogglePreview: () => void;
  onSeek: (ratio: number) => void;
}) {
  const buyLabel = `Buy Now — ${pack.priceLabel}`;
  return (
    <article className="pack-card" id={pack.id}>
      <div className="pack-card__top">
        <small>
          {pack.bpm} · {pack.contents}
        </small>
        <div className="pack-card__badges">
          {pack.compareAtPriceLabel ? <span className="holiday-sale-pill">{HOLIDAY_SALE_LABEL}</span> : null}
          {pack.badge ? <em className="gear-badge">{pack.badge}</em> : null}
        </div>
      </div>
      <div className="pack-card__title">
        <h3>{pack.name}</h3>
        <PackPrice pack={pack} />
      </div>
      <p className="pack-card__blurb">{pack.blurb}</p>
      {pack.previewUrl ? (
        <AudioPreviewBar
          id={pack.id}
          label={pack.name}
          playing={playing}
          progress={progress}
          elapsed={elapsed}
          duration={duration}
          onToggle={onTogglePreview}
          onSeek={onSeek}
        />
      ) : null}
      {pack.checkoutUrl ? (
        <a
          className="btn-primary pack-card__cta"
          href={pack.checkoutUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => sendTracking("/api/track-click", { target: packTarget(pack.id), category: "pack" })}
          onAuxClick={(event) => {
            if (event.button === 1) sendTracking("/api/track-click", { target: packTarget(pack.id), category: "pack" });
          }}
        >
          {buyLabel}
        </a>
      ) : null}
    </article>
  );
}

function PackEmailForm({
  idPrefix,
  buttonLabel,
  onSuccess,
}: {
  idPrefix: string;
  buttonLabel: string;
  onSuccess?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, intent: "pack" }),
      });
      const data = (await response.json()) as { ok?: boolean; message?: string; error?: string };
      if (!response.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Could not save that email.");
        return;
      }
      setStatus("ok");
      setMessage(onSuccess ? "Download unlocked." : "You are on the list for the launch link and early-access code.");
      onSuccess?.();
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <form className="pack-email" onSubmit={onSubmit}>
      <label className="sr-only" htmlFor={`${idPrefix}-email`}>
        Email
      </label>
      <input
        id={`${idPrefix}-email`}
        type="email"
        required
        autoComplete="email"
        placeholder="producer@studio.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <button className="solid" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Saving…" : buttonLabel}
      </button>
      <p className={`status ${status === "error" ? "error" : ""}`} role="status">
        {message}
      </p>
    </form>
  );
}
