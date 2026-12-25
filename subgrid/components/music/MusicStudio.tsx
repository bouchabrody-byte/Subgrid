"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const PREVIEW_SRC = "/audio/homepage-club-loop.mp3?v=3";
const BOOKING_EMAIL = "subgridhq@gmail.com";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function MusicStudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const audio = new Audio(PREVIEW_SRC);
    audio.preload = "metadata";
    audioRef.current = audio;
    const sync = () => {
      setElapsed(audio.currentTime);
      setDuration(audio.duration || 0);
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    };
    const onEnded = () => {
      setPlaying(false);
      setProgress(0);
      setElapsed(0);
    };
    audio.addEventListener("timeupdate", sync);
    audio.addEventListener("loadedmetadata", sync);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", sync);
      audio.removeEventListener("loadedmetadata", sync);
      audio.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
  }, []);

  async function togglePreview() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  }

  async function copyEmail() {
    let ok = false;
    try {
      await navigator.clipboard.writeText(BOOKING_EMAIL);
      ok = true;
    } catch {
      const field = document.createElement("textarea");
      field.value = BOOKING_EMAIL;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      ok = document.execCommand("copy");
      field.remove();
    }
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="music-page wrap">
      <header className="page-hero music-hero">
        <p className="kicker">DJ / PRODUCER · COLORADO · PEAK-TIME TECH HOUSE</p>
        <h1>SUBGRID — Music & DJ Project</h1>
        <p>
          SUBGRID is a Colorado DJ and producer project and an independent peak-time tech house label,
          built alongside the producer toolkit. The sound sits with Odd Mob, Chris Lake, and Max Styler:
          club records, DJ sets, and tools for the same rooms.
        </p>
        <div className="home-hero__ctas">
          <a className="btn-primary" href={`mailto:${BOOKING_EMAIL}`}>
            Booking & Promo Inquiries
          </a>
          <Link className="btn-secondary" href="/packs">
            Explore Sample Packs
          </Link>
        </div>
      </header>

      <section className="music-section" aria-labelledby="releases-heading">
        <div className="music-section__head">
          <p className="kicker">RELEASES & CLUB MIXES</p>
          <h2 id="releases-heading">On the grid</h2>
        </div>
        <div className="music-grid">
          <article className="music-card">
            <p className="kicker">IN PRODUCTION</p>
            <h3>Debut Single</h3>
            <p>Peak-time club tech house single. Studio work is underway for the first SUBGRID release.</p>
          </article>
          <article className="music-card">
            <p className="kicker">COMING SOON</p>
            <h3>SUBGRID Club Mix Vol. 01</h3>
            <p>A club mix built for peak-time floors. The first volume lands after the debut single.</p>
          </article>
          <article className="music-card music-card--preview">
            <p className="kicker">STUDIO PREVIEW</p>
            <h3>SUBGRID Club ID — Studio Preview</h3>
            <p>Play the current 134 BPM club loop from the studio while the debut single is in production.</p>
            <div className="pack-preview">
              <button type="button" className="pack-preview__play" onClick={() => void togglePreview()} aria-pressed={playing}>
                {playing ? "Pause preview" : "Play preview"}
              </button>
              <div className="pack-preview__bar" aria-hidden="true">
                <i style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              <span className="pack-preview__time">
                {formatTime(elapsed)} / {formatTime(duration)}
              </span>
            </div>
          </article>
        </div>
      </section>

      <section className="music-section" aria-labelledby="channels-heading">
        <div className="music-section__head">
          <p className="kicker">CHANNELS</p>
          <h2 id="channels-heading">Find SUBGRID</h2>
        </div>
        <div className="music-channels">
          <article className="music-card">
            <p className="kicker">READY SLOT</p>
            <h3>SoundCloud</h3>
            <p>@subgridtools · SUBGRID</p>
            <p className="note">Embed and profile link go here when the channel is published.</p>
          </article>
          <article className="music-card">
            <p className="kicker">READY SLOT</p>
            <h3>YouTube</h3>
            <p>@subgridtools · SUBGRID</p>
            <p className="note">Embed and channel link go here when the channel is published.</p>
          </article>
          <a className="music-card music-card--link" href="https://x.com/Subgridtools" target="_blank" rel="noopener noreferrer">
            <p className="kicker">LIVE</p>
            <h3>X</h3>
            <p>@Subgridtools</p>
          </a>
          <a
            className="music-card music-card--link"
            href="https://www.instagram.com/subgridtools/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="kicker">LIVE</p>
            <h3>Instagram</h3>
            <p>@subgridtools</p>
          </a>
          <a className="music-card music-card--link" href="https://www.tiktok.com/@subgrid" target="_blank" rel="noopener noreferrer">
            <p className="kicker">LIVE</p>
            <h3>TikTok</h3>
            <p>@subgrid</p>
          </a>
        </div>
      </section>

      <section className="music-section" aria-labelledby="epk-heading">
        <div className="music-section__head">
          <p className="kicker">DJ ELECTRONIC PRESS KIT</p>
          <h2 id="epk-heading">Promoter sheet</h2>
        </div>
        <dl className="music-epk">
          <div>
            <dt>Based In</dt>
            <dd>Colorado (Denver / Front Range)</dd>
          </div>
          <div>
            <dt>Sound</dt>
            <dd>Peak-Time Club Tech House, Bass House, Afro & Latin House</dd>
          </div>
          <div>
            <dt>Tech Rider (Club Standard)</dt>
            <dd>2–4x Pioneer CDJ-3000 (linked via Pro DJ Link) + DJM-A9 or DJM-V10, booth monitors</dd>
          </div>
          <div>
            <dt>Booking / Promo Contact</dt>
            <dd>
              <a href={`mailto:${BOOKING_EMAIL}`}>{BOOKING_EMAIL}</a>
              <button type="button" className="btn-secondary music-copy" onClick={() => void copyEmail()}>
                {copied ? "Copied" : "Copy email"}
              </button>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
