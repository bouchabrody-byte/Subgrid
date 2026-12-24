"use client";

import { useEffect } from "react";
import { sendTracking } from "@/lib/beacon";

const VISIT_KEY = "subgrid:visit";

export function VisitTracker() {
  useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.webdriver === true) return;

    let shouldSend = true;
    try {
      if (sessionStorage.getItem(VISIT_KEY)) {
        shouldSend = false;
      } else {
        sessionStorage.setItem(VISIT_KEY, "1");
      }
    } catch {
      shouldSend = true;
    }

    if (shouldSend) sendTracking("/api/track-visit", {});
  }, []);

  return null;
}
