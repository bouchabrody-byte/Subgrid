"use client";

import { useEffect, useRef } from "react";
import { useClub } from "@/components/club/ClubAudioProvider";
import { CLUB_TRACK_KEY, CLUB_TRACK_TITLE } from "@/lib/club-track";

export function ClubVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { isPlaying, reducedMotion, getEngine } = useClub();
  const peaks = useRef<number[]>([]);
  const holdUntil = useRef<number[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    const freq = new Uint8Array(64);
    let gradient: CanvasGradient | null = null;
    let lastSize = "";

    const draw = (now: number) => {
      const parent = canvas.parentElement;
      const width = Math.floor(canvas.getBoundingClientRect().width) || parent?.clientWidth || 0;
      if (width <= 0) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const mobile = window.innerWidth < 768;
      const bars = mobile ? 24 : 32;
      const height = mobile ? 56 : 72;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const sizeKey = `${width}x${height}x${dpr}`;
      if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.height = `${height}px`;
      }
      if (lastSize !== sizeKey) {
        gradient = ctx.createLinearGradient(0, height, 0, 0);
        gradient.addColorStop(0, "#8b5cf6");
        gradient.addColorStop(0.45, "#00f0ff");
        gradient.addColorStop(0.8, "#d4ff4a");
        gradient.addColorStop(1, "#ff2bd6");
        lastSize = sizeKey;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (peaks.current.length !== bars) {
        peaks.current = Array.from({ length: bars }, () => 0);
        holdUntil.current = Array.from({ length: bars }, () => 0);
      }

      const engine = getEngine();
      if (engine && isPlaying) engine.getFrequencyData(freq);
      else freq.fill(0);

      const gap = 3;
      const barW = Math.max(2, (width - gap * (bars - 1)) / bars);
      for (let i = 0; i < bars; i += 1) {
        const t = i / Math.max(1, bars - 1);
        const bin = Math.min(freq.length - 1, Math.floor(freq.length ** t) - 1);
        const live = isPlaying ? (freq[Math.max(0, bin)] ?? 0) / 255 : 0.08 + 0.06 * (0.5 + 0.5 * Math.sin(now / 900 + i));
        const h = Math.max(2, live * (height - 8));
        const x = i * (barW + gap);
        ctx.fillStyle = isPlaying && gradient ? gradient : "rgba(0,240,255,.30)";
        ctx.fillRect(x, height - h, barW, h);
        if (isPlaying) {
          if (h >= (peaks.current[i] ?? 0)) {
            peaks.current[i] = h;
            holdUntil.current[i] = now + 600;
          } else if (now > (holdUntil.current[i] ?? 0)) {
            peaks.current[i] = Math.max(h, (peaks.current[i] ?? 0) - 0.6 * (height / 60));
          }
          ctx.fillStyle = i % 2 === 0 ? "#ff8a00" : "#ff2bd6";
          ctx.fillRect(x, height - (peaks.current[i] ?? 0) - 2, barW, 2);
        }
      }

      if (document.hidden) return;
      if (!isPlaying && reducedMotion) return;
      frame = requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    observer.observe(canvas);
    frame = requestAnimationFrame(draw);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isPlaying, reducedMotion, getEngine]);

  return (
    <div className="club-visualizer">
      <div className="club-visualizer__meta">
        <span>
          {CLUB_TRACK_TITLE} · {CLUB_TRACK_KEY}
        </span>
        <span>{isPlaying ? "LIVE" : "ARMED"}</span>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
