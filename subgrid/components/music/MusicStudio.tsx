"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AudioPreviewBar } from "@/components/AudioPreviewBar";
import { PageHeader } from "@/components/PageHeader";
import { useClub } from "@/components/club/ClubAudioProvider";
import { sendTracking } from "@/lib/beacon";

const BOOKING_EMAIL = "subgridhq@gmail.com";

const SPOTIFY_ARTIST = "https://open.spotify.com/artist/6Ay2LSnsiCwOckZYesLMX9";
const APPLE_MUSIC_ARTIST = "https://music.apple.com/us/artist/subgrid/6851980633";
const DISTROKID_REFERRAL = "https://distrokid.com/vip/seven/14484103";

const TRACKS = [
  {
    id: "madness",
    title: "MADNESS (Club Snippet)",
    meta: "130 BPM · F Minor · 0:29",
    src: "/audio/madness-homepage-snippet.mp3?v=1",
    spotify: "https://open.spotify.com/track/0tuXnorDJq2v1PLNohtzAy",
    appleMusic: "https://music.apple.com/us/album/madness/6852030673?i=6852030674",
  },
  {
    id: "in-my-mind",
    title: "IN MY MIND",
    meta: "Peak-Time Club Tech House · 0:30",
    src: "/audio/in-my-mind-preview.mp3",
    spotify: "https://open.spotify.com/track/1u05H16ClYp544O1cVsMKv",
    appleMusic: "https://music.apple.com/us/album/in-my-mind/6852064405?i=6852064406",
  },
] as const;

const RELEASES = [
  {
    id: "madness",
    title: "MADNESS",
    meta: "Single · 130 BPM · F Minor · Peak-Time Club Tech House",
    copy: "Bouncy peak-time club tech house built for late-night rooms.",
    spotify: {
      href: "https://open.spotify.com/track/0tuXnorDJq2v1PLNohtzAy",
      itemId: "madness-spotify",
    },
    appleMusic: {
      href: "https://music.apple.com/us/album/madness/6852030673?i=6852030674",
      itemId: "madness-apple",
    },
  },
  {
    id: "in-my-mind",
    title: "IN MY MIND",
    meta: "Single · Peak-Time Club Tech House",
    copy: "Groovy peak-time tech house single made for club floors.",
    spotify: {
      href: "https://open.spotify.com/track/1u05H16ClYp544O1cVsMKv",
      itemId: "in-my-mind-spotify",
    },
    appleMusic: {
      href: "https://music.apple.com/us/album/in-my-mind/6852064405?i=6852064406",
      itemId: "in-my-mind-apple",
    },
  },
] as const;

function trackMusicClick(itemId: string) {
  sendTracking("/api/track-click", { target: `music:${itemId}`, category: "music", itemId });
}

export function MusicStudio() {
  const club = useClub();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;
    const sync = () => {
      setElapsed(audio.currentTime);
      setDuration(audio.duration || 0);
      setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
    };
    const onEnded = () => {
      setPlayingId(null);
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

  useEffect(() => {
    const probes = TRACKS.map((track) => {
      const probe = new Audio();
      probe.preload = "metadata";
      const onMeta = () => {
        if (Number.isFinite(probe.duration) && probe.duration > 0) {
          setDurations((current) => ({ ...current, [track.id]: probe.duration }));
        }
      };
      probe.addEventListener("loadedmetadata", onMeta);
      probe.src = track.src;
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

  async function toggleTrack(id: string, src: string) {
    const audio = audioRef.current;
    if (!audio) return;
    if (playingId === id) {
      audio.pause();
      setPlayingId(null);
      return;
    }
    if (club.isPlaying) club.pause();
    audio.pause();
    audio.src = src;
    try {
      await audio.play();
      setPlayingId(id);
    } catch {
      setPlayingId(null);
    }
  }

  async function seekTrack(id: string, src: string, ratio: number) {
    const audio = audioRef.current;
    if (!audio) return;
    if (playingId !== id) {
      if (club.isPlaying) club.pause();
      audio.pause();
      audio.src = src;
      try {
        await audio.play();
        setPlayingId(id);
      } catch {
        setPlayingId(null);
        return;
      }
    }
    const length = audio.duration || durations[id] || 0;
    if (length > 0) audio.currentTime = Math.min(length, Math.max(0, ratio * length));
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
    <div className="music-page wrap page-enter">
      <PageHeader
        kicker="DJ / PRODUCER · COLORADO · PEAK-TIME TECH HOUSE"
        title="SUBGRID — Music & DJ Project"
        lead="Colorado DJ & producer project and independent peak-time tech house label—Odd Mob, Chris Lake, and Max Styler energy, built for late-night rooms."
        actions={
          <div className="home-hero__ctas">
            <a className="btn-primary" href={`mailto:${BOOKING_EMAIL}`}>
              Booking & Promo Inquiries
            </a>
            <Link className="btn-secondary" href="/packs">
              Explore Sample Packs
            </Link>
          </div>
        }
      />

      <section className="music-section" aria-labelledby="booth-heading">
        <div className="music-section__head">
          <p className="kicker">LISTEN · PREVIEWS</p>
          <h2 id="booth-heading">In the booth</h2>
        </div>
        <div className="music-deck">
          {TRACKS.map((track) => {
            const playing = playingId === track.id;
            const known = durations[track.id] ?? 0;
            return (
              <article className={`music-track ${playing ? "is-playing" : ""}`} key={track.id}>
                <div>
                  <h3>{track.title}</h3>
                  <p>{track.meta}</p>
                  <p className="music-track__listen">
                    <a href={track.spotify} target="_blank" rel="noopener noreferrer">
                      Spotify
                    </a>
                    <a href={track.appleMusic} target="_blank" rel="noopener noreferrer">
                      Apple Music
                    </a>
                  </p>
                </div>
                <AudioPreviewBar
                  id={track.id}
                  label={track.title}
                  playing={playing}
                  progress={playing ? progress : 0}
                  elapsed={playing ? elapsed : 0}
                  duration={playing ? duration || known : known}
                  onToggle={() => void toggleTrack(track.id, track.src)}
                  onSeek={(ratio) => void seekTrack(track.id, track.src, ratio)}
                />
              </article>
            );
          })}
        </div>
      </section>

      <section className="music-section" aria-labelledby="releases-heading">
        <div className="music-section__head">
          <p className="kicker">RELEASES</p>
          <h2 id="releases-heading">Out now</h2>
        </div>
        <div className="music-pipeline">
          {RELEASES.map((release) => (
            <article className="music-card music-card--status" key={release.id}>
              <p className="kicker">
                <i className="status-dot status-dot--live" /> OUT NOW
              </p>
              <h3>{release.title}</h3>
              <p>{release.meta}</p>
              <p>{release.copy}</p>
              <p className="music-track__listen">
                <a
                  href={release.spotify.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMusicClick(release.spotify.itemId)}
                  onAuxClick={(event) => {
                    if (event.button === 1) trackMusicClick(release.spotify.itemId);
                  }}
                >
                  Spotify
                </a>
                <a
                  href={release.appleMusic.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMusicClick(release.appleMusic.itemId)}
                  onAuxClick={(event) => {
                    if (event.button === 1) trackMusicClick(release.appleMusic.itemId);
                  }}
                >
                  Apple Music
                </a>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="music-section" aria-labelledby="channels-heading">
        <div className="music-section__head">
          <p className="kicker">CHANNELS</p>
          <h2 id="channels-heading">Follow SUBGRID</h2>
        </div>
        <div className="music-channels">
          <a
            className="music-card music-card--link"
            href={SPOTIFY_ARTIST}
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="kicker">LIVE</p>
            <h3>Spotify ↗</h3>
            <p>SUBGRID</p>
          </a>
          <a
            className="music-card music-card--link"
            href={APPLE_MUSIC_ARTIST}
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="kicker">LIVE</p>
            <h3>Apple Music ↗</h3>
            <p>SUBGRID</p>
          </a>
          <a
            className="music-card music-card--link"
            href="https://soundcloud.com/subgridmusic"
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="kicker">LIVE</p>
            <h3>SoundCloud ↗</h3>
            <p>subgridmusic</p>
          </a>
          <a
            className="music-card music-card--link"
            href="https://www.youtube.com/@subgridmusic"
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="kicker">LIVE</p>
            <h3>YouTube ↗</h3>
            <p>@subgridmusic</p>
          </a>
          <a className="music-card music-card--link" href="https://x.com/subgridmusic" target="_blank" rel="noopener noreferrer">
            <p className="kicker">LIVE</p>
            <h3>X ↗</h3>
            <p>@subgridmusic</p>
          </a>
          <a
            className="music-card music-card--link"
            href="https://www.instagram.com/subgridmusic/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="kicker">LIVE</p>
            <h3>Instagram ↗</h3>
            <p>@subgridmusic</p>
          </a>
          <a
            className="music-card music-card--link"
            href="https://www.tiktok.com/@subgridmusic4"
            target="_blank"
            rel="noopener noreferrer"
          >
            <p className="kicker">LIVE</p>
            <h3>TikTok ↗</h3>
            <p>@subgridmusic4</p>
          </a>
          <a
            className="music-card music-card--link"
            href={DISTROKID_REFERRAL}
            target="_blank"
            rel="noopener noreferrer sponsored"
          >
            <p className="kicker">DISTRIBUTION</p>
            <h3>DistroKid (7% Off) ↗</h3>
            <p>Release peak-time club tracks</p>
          </a>
        </div>
      </section>

      <section className="music-section" aria-labelledby="epk-heading" id="epk">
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
              <button type="button" className={`btn-secondary music-copy ${copied ? "is-copied" : ""}`} onClick={() => void copyEmail()}>
                {copied ? "Copied ✓" : "Copy email"}
              </button>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
