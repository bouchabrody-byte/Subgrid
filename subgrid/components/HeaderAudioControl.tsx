"use client";

import { usePathname } from "next/navigation";
import { useClub } from "@/components/club/ClubAudioProvider";

export function HeaderAudioControl() {
  const pathname = usePathname();
  const club = useClub();
  const visible = pathname === "/" || club.status === "playing" || club.status === "stopping";
  if (!visible || !club.supported) return null;
  const playing = club.status === "playing" || club.status === "starting";

  return (
    <button
      type="button"
      className={`header-audio ${playing ? "is-live" : ""}`}
      aria-pressed={playing}
      aria-label={playing ? "Pause club groove" : "Play club groove"}
      onClick={() => void club.toggle()}
    >
      <span className="header-audio__full">{playing ? "❚❚ LIVE" : "▶ SOUND"}</span>
      <span className="header-audio__icon" aria-hidden="true">
        {playing ? "❚❚" : "▶"}
      </span>
      {playing ? (
        <span className="header-audio__bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : null}
    </button>
  );
}
