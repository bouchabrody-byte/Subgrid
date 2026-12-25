"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useClub } from "@/components/club/ClubAudioProvider";
import { packs, type PackItem } from "@/data/packs";
import { sendTracking } from "@/lib/beacon";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function PacksStore() {
  const club = useClub();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [openBuyId, setOpenBuyId] = useState<string | null>(null);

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

  async function togglePreview(pack: PackItem) {
    const audio = audioRef.current;
    if (!audio || !pack.previewUrl) return;
    if (playingId === pack.id) {
      audio.pause();
      setPlayingId(null);
      return;
    }
    if (club.isPlaying) club.pause();
    audio.pause();
    audio.src = pack.previewUrl;
    try {
      await audio.play();
      setPlayingId(pack.id);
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
          buyOpen={openBuyId === pack.id}
          onTogglePreview={() => void togglePreview(pack)}
          onUnlock={() => {
            setUnlocked(true);
            if (pack.downloadUrl) triggerDownload(pack.downloadUrl);
          }}
          onBuy={() => {
            if (pack.checkoutUrl) {
              sendTracking("/api/track-click", { itemId: pack.id });
              window.open(pack.checkoutUrl, "_blank", "noopener");
              return;
            }
            setOpenBuyId((current) => (current === pack.id ? null : pack.id));
          }}
        />
      ))}
    </div>
  );
}

function PackCard({
  pack,
  playing,
  progress,
  elapsed,
  duration,
  unlocked,
  buyOpen,
  onTogglePreview,
  onUnlock,
  onBuy,
}: {
  pack: PackItem;
  playing: boolean;
  progress: number;
  elapsed: number;
  duration: number;
  unlocked: boolean;
  buyOpen: boolean;
  onTogglePreview: () => void;
  onUnlock: () => void;
  onBuy: () => void;
}) {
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
          rel="noopener"
          onClick={() => sendTracking("/api/track-click", { itemId: pack.id })}
        >
          Buy Now
        </a>
      ) : (
        <>
          <button type="button" className="btn-primary pack-card__cta" onClick={onBuy}>
            Buy Now
          </button>
          {buyOpen ? (
            <div className="pack-buy-form">
              <p>Checkout opens shortly — get the instant launch link & 15% early-access code</p>
              <PackEmailForm idPrefix={`buy-${pack.id}`} buttonLabel="Send the launch link" />
            </div>
          ) : null}
        </>
      )}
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
