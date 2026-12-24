"use client";

import { FormEvent, useState } from "react";
import { INTENTS, type Intent } from "@/lib/email";

const INTENT_LABELS: Record<Intent, string> = {
  pack: "Free pack",
  pro: "Pro early access",
  both: "Pack + Pro",
};

export function SignupForm({
  variant,
  showIntent = true,
  idPrefix,
  onSubscribed,
}: {
  variant: "hero" | "waitlist";
  showIntent?: boolean;
  idPrefix: string;
  onSubscribed?: () => void;
}) {
  const [email, setEmail] = useState("");
  const [intent, setIntent] = useState<Intent>("both");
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
        body: JSON.stringify({ email, intent }),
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
        onSubscribed?.();
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  const emailId = `${idPrefix}-email`;

  return (
    <form
      className={`signup-form ${variant === "hero" ? "hero-variant" : "waitlist-variant"}`}
      onSubmit={onSubmit}
    >
      <label className="sr-only" htmlFor={emailId}>
        Email
      </label>
      <input
        id={emailId}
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
      {showIntent ? (
        <fieldset className="intent-picker">
          <legend className="sr-only">What are you interested in?</legend>
          {INTENTS.map((value) => (
            <button
              key={value}
              type="button"
              className="chip"
              aria-pressed={intent === value}
              onClick={() => setIntent(value)}
            >
              {INTENT_LABELS[value]}
            </button>
          ))}
        </fieldset>
      ) : null}
      <p className={`status ${status === "error" ? "error" : ""}`} role="status">
        {message}
      </p>
    </form>
  );
}
