"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { sendTracking } from "@/lib/beacon";

const TRACKED_PATHS = new Set(["/", "/tools", "/packs", "/gear", "/music"]);

export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.webdriver === true) return;
    if (!TRACKED_PATHS.has(pathname)) return;

    const visitKey = `subgrid:visit:${pathname}`;
    let shouldSend = true;
    try {
      if (sessionStorage.getItem(visitKey)) {
        shouldSend = false;
      } else {
        sessionStorage.setItem(visitKey, "1");
      }
    } catch {
      shouldSend = true;
    }

    if (shouldSend) sendTracking("/api/track-visit", { path: pathname });
  }, [pathname]);

  return null;
}
