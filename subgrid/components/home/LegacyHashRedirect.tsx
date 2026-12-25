"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const MAP: Record<string, string> = {
  "#timing": "/tools#bpm",
  "#keys": "/tools#tuning",
  "#arrangement": "/tools#arrangement",
  "#checklist": "/tools#mixdown",
  "#gear": "/gear",
  "#hero-signup": "/tools#waitlist",
  "#waitlist": "/tools#waitlist",
};

export function LegacyHashRedirect() {
  const router = useRouter();
  useEffect(() => {
    const go = () => {
      const next = MAP[window.location.hash];
      if (next) router.replace(next);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [router]);
  return null;
}
