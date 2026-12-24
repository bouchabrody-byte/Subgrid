"use client";

import { useEffect, useMemo, useState } from "react";
import { CHECKLIST, CHECKLIST_STORAGE_KEY } from "@/lib/checklist";

export function Checklist() {
  const [done, setDone] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (raw) setDone(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      setDone({});
    }
  }, []);

  function toggle(id: string) {
    setDone((current) => {
      const next = { ...current, [id]: !current[id] };
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }

  const completed = useMemo(
    () => CHECKLIST.filter((item) => done[item.id]).length,
    [done],
  );
  const ratio = completed / CHECKLIST.length;

  return (
    <section className="section" id="checklist">
      <div className="section-head">
        <div>
          <h2>Mixdown & club-readiness checklist</h2>
          <p>
            Pre-master checks for loudness, true peak, mono low end, kick-to-sub headroom, and
            DJ intro / outro phrasing. Progress stays in this browser.
          </p>
        </div>
        <div className="hz-hero">
          <b style={{ fontSize: 28 }}>
            {completed}/{CHECKLIST.length}
          </b>
        </div>
      </div>
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${ratio * 100}%` }} />
      </div>
      <div className="checks">
        {CHECKLIST.map((item) => {
          const checked = Boolean(done[item.id]);
          return (
            <label className={`check ${checked ? "done" : ""}`} key={item.id}>
              <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} />
              <span>
                <strong>
                  {item.group} · {item.title}
                </strong>
                <span className="note">{item.detail}</span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
