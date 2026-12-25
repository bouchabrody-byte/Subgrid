"use client";

import Image from "next/image";
import { FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { useClub } from "@/components/club/ClubAudioProvider";
import { packs, type PackItem } from "@/data/packs";
import { packTarget, PRO_MEMBERSHIP_TARGET } from "@/lib/analytics";
import { sendTracking } from "@/lib/beacon";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function PacksStore({ children }: { children?: ReactNode }) {
  const club = useClub();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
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

  function triggerDownload(url: string) {
    const link = document.createElement("a");
    link.href = url;
    link.download = "subgrid-free-starter-pack.zip";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <>
    <ProMembership
      playingId={playingId}
      progress={progress}
      elapsed={elapsed}
      duration={duration}
      onTogglePreview={(id, previewUrl) => void togglePreview(id, previewUrl)}
    />
    {children}
    <div className="packs-grid">
      {packs.map((pack) => (
        <PackCard
          key={pack.id}
          pack={pack}
          playing={playingId === pack.id}
          progress={playingId === pack.id ? progress : 0}
          elapsed={playingId === pack.id ? elapsed : 0}
          duration={playingId === pack.id ? duration : 0}
          unlocked={unlocked}
          onTogglePreview={() => void togglePreview(pack.id, pack.previewUrl)}
          onUnlock={() => {
            setUnlocked(true);
            if (pack.downloadUrl) triggerDownload(pack.downloadUrl);
          }}
        />
      ))}
    </div>
    </>
  );
}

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

function ProMembership({
  playingId,
  progress,
  elapsed,
  duration,
  onTogglePreview,
}: {
  playingId: string | null;
  progress: number;
  elapsed: number;
  duration: number;
  onTogglePreview: (id: string, previewUrl: string) => void;
}) {
  return (
    <section className="pro-feature" id="pro">
      <p className="kicker">MEMBERSHIP · MONTH 1</p>
      <h2>SUBGRID PRO — $7/MO</h2>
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
      <div className="pro-drops">
        {PRO_DROPS.map((drop) => {
          const playing = playingId === drop.id;
          return (
            <article className="pro-drop" key={drop.id}>
              <Image src={drop.cover} alt={`${drop.title} cover`} width={1200} height={1200} />
              <h3>{drop.title}</h3>
              <p>{drop.meta}</p>
              <div className="pack-preview">
                <button
                  type="button"
                  className="pack-preview__play"
                  onClick={() => onTogglePreview(drop.id, drop.previewUrl)}
                  aria-pressed={playing}
                >
                  {playing ? "Pause preview" : "Play preview"}
                </button>
                <div className="pack-preview__bar" aria-hidden="true">
                  <i style={{ width: `${Math.round((playing ? progress : 0) * 100)}%` }} />
                </div>
                <span className="pack-preview__time">
                  {formatTime(playing ? elapsed : 0)} / {formatTime(playing ? duration : 0)}
                </span>
              </div>
            </article>
          );
        })}
      </div>
      <a
        className="btn-primary pro-feature__cta"
        href="https://subgridtools.gumroad.com/l/pro"
        target="_blank"
        rel="noopener"
        onClick={() => sendTracking("/api/track-click", { target: PRO_MEMBERSHIP_TARGET, category: "pack" })}
      >
        Join SUBGRID Pro — $7/mo
      </a>
    </section>
  );
}

function PackCard({
  pack,
  playing,
  progress,
  elapsed,
  duration,
  unlocked,
  onTogglePreview,
  onUnlock,
}: {
  pack: PackItem;
  playing: boolean;
  progress: number;
  elapsed: number;
  duration: number;
  unlocked: boolean;
  onTogglePreview: () => void;
  onUnlock: () => void;
}) {
  const buyLabel =
    pack.kind === "bundle" ? `Get All 4 Packs — ${pack.priceLabel}` : `Buy Now — ${pack.priceLabel}`;
  return (
    <article className={`pack-card ${pack.kind === "bundle" ? "is-bundle" : ""}`} id={pack.id}>
      <div className="pack-card__top">
        <small>
          {pack.bpm} · {pack.contents}
        </small>
        {pack.badge ? <em className="gear-badge">{pack.badge}</em> : null}
      </div>
      <h2>{pack.name}</h2>
      <p className="pack-card__price">{pack.priceLabel}</p>
      <p>{pack.blurb}</p>
      {pack.previewUrl ? (
        <div className="pack-preview">
          <button type="button" className="pack-preview__play" onClick={onTogglePreview} aria-pressed={playing}>
            {playing ? "Pause preview" : "Play preview"}
          </button>
          <div className="pack-preview__bar" aria-hidden="true">
            <i style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <span className="pack-preview__time">
            {formatTime(elapsed)} / {formatTime(duration)}
          </span>
        </div>
      ) : (
        <p className="note">Bundle preview plays from the four included packs above.</p>
      )}
      {pack.kind === "free" ? (
        unlocked && pack.downloadUrl ? (
          <a className="btn-primary pack-card__cta" href={pack.downloadUrl} download="subgrid-free-starter-pack.zip">
            Download free starter pack
          </a>
        ) : (
          <PackEmailForm
            idPrefix={`unlock-${pack.id}`}
            buttonLabel="Unlock free download"
            onSuccess={onUnlock}
          />
        )
      ) : pack.checkoutUrl ? (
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
