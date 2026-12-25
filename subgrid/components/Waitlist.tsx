"use client";

import { useEffect, useState } from "react";
import { SignupForm } from "@/components/SignupForm";

export const SIGNUP_BADGE_MIN = 25;

export function Waitlist() {
  const [signups, setSignups] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((response) => response.json())
      .then((data: { signups?: number }) => {
        if (typeof data.signups === "number") setSignups(data.signups);
      })
      .catch(() => undefined);
  }, []);

  return (
    <section className="section" id="waitlist">
      <div className="waitlist">
        <div>
          <p className="kicker">Free pack + Pro waitlist</p>
          <h2 style={{ margin: "0 0 10px", fontSize: 32, letterSpacing: "-0.03em" }}>
            Free Tech House Ableton 12 Rack & Template Pack
          </h2>
          <p className="note">
            Join for the free rack and template pack, plus early access to the $7/mo Pro Toolkit:
            custom MIDI rolling-bass generator, saved presets, and unlimited arrangement exports.
            The free calculators in Tools stay free.
          </p>
          {signups != null && signups >= SIGNUP_BADGE_MIN ? (
            <p className="note" style={{ marginTop: 12, fontFamily: "var(--font-plex-mono), monospace" }}>
              {signups} {signups === 1 ? "producer" : "producers"} on the list
            </p>
          ) : signups != null ? (
            <p className="note" style={{ marginTop: 12, fontFamily: "var(--font-plex-mono), monospace" }}>
              Early access list is open. Join for the free rack pack and Pro updates.
            </p>
          ) : null}
        </div>
        <SignupForm
          variant="waitlist"
          idPrefix="waitlist"
          onSubscribed={() => {
            fetch("/api/stats")
              .then((response) => response.json())
              .then((data: { signups?: number }) => {
                if (typeof data.signups === "number") setSignups(data.signups);
              })
              .catch(() => undefined);
          }}
        />
      </div>
    </section>
  );
}
