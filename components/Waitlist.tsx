"use client";

import { FormEvent, useEffect, useState } from "react";

export function Waitlist() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const [signups, setSignups] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((response) => response.json())
      .then((data: { signups?: number }) => {
        if (typeof data.signups === "number") setSignups(data.signups);
      })
      .catch(() => undefined);
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, intent: "both" }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        status?: string;
        message?: string;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Could not join the list.");
        return;
      }
      setStatus("ok");
      setMessage(data.message || "You are on the list.");
      setEmail("");
      if (data.status === "subscribed") {
        setSignups((current) => (current == null ? current : current + 1));
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  return (
    <section className="section" id="waitlist">
      <div className="waitlist">
        <div>
          <p className="kicker">Free pack + Pro waitlist</p>
          <h2 style={{ margin: "0 0 10px", fontSize: 32, letterSpacing: "-0.03em" }}>
            Dark Tech House Ableton 12 Rack & Template Pack
          </h2>
          <p className="note">
            Join for the free rack and template pack, plus early access to the $7/mo Pro Toolkit:
            custom MIDI rolling-bass generator, saved presets, and unlimited arrangement exports.
            The free calculators on this page stay free.
          </p>
          {signups != null ? (
            <p className="note" style={{ marginTop: 12, fontFamily: "var(--font-plex-mono), monospace" }}>
              {signups} {signups === 1 ? "producer" : "producers"} on the list
            </p>
          ) : null}
        </div>
        <form onSubmit={onSubmit}>
          <label className="sr-only" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="producer@studio.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button className="solid" type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Saving…" : "Get the pack + Pro access"}
          </button>
          <p className={`status ${status === "error" ? "error" : ""}`} role="status">
            {message}
          </p>
        </form>
      </div>
    </section>
  );
}
