"use client";

import { useEffect, useMemo, useState } from "react";
import { CHECKLIST, CHECKLIST_STORAGE_KEY } from "@/lib/checklist";

export function Checklist() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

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

  function resetChecklist() {
    setDone({});
    setConfirmReset(false);
    try {
      window.localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    } catch {
      /* storage can be blocked */
    }
  }

  const completed = useMemo(
    () => CHECKLIST.filter((item) => done[item.id]).length,
    [done],
  );
  const ratio = completed / CHECKLIST.length;

  return (
    <section className="section" id="mixdown">
      <div className="section-head">
        <div>
          <p className="kicker">T-04</p>
          <h2>Mixdown & club-readiness checklist</h2>
          <p>
            Pre-master checks for loudness, true peak, mono low end, kick-to-sub headroom, and
            DJ intro / outro phrasing. Progress stays in this browser.
          </p>
        </div>
        <div className="checklist-meter">
          <b>
            {completed}/{CHECKLIST.length}
          </b>
          <div className="progress" aria-hidden="true">
            <i style={{ width: `${ratio * 100}%` }} />
          </div>
          {completed === CHECKLIST.length ? <span className="club-ready">Club-ready.</span> : null}
          {confirmReset ? (
            <p className="note">
              Reset?{" "}
              <button type="button" className="ghost" onClick={resetChecklist}>
                Yes
              </button>{" "}
              <button type="button" className="ghost" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </p>
          ) : (
            <button type="button" className="ghost" onClick={() => setConfirmReset(true)}>
              Reset
            </button>
          )}
        </div>
      </div>
      <div className="check-groups">
      {[...new Set(CHECKLIST.map((item) => item.group))].map((group) => {
        const items = CHECKLIST.filter((item) => item.group === group);
        const groupDone = items.filter((item) => done[item.id]).length;
        return (
          <div className="check-group" key={group}>
            <div className="check-group__head">
              <h3>{group}</h3>
              <span>
                {groupDone}/{items.length}
              </span>
            </div>
            <div className="checks">
              {items.map((item) => {
                const checked = Boolean(done[item.id]);
                return (
                  <label className={`check ${checked ? "done" : ""}`} key={item.id}>
                    <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} />
                    <span>
                      <strong>{item.title}</strong>
                      <span className="note">{item.detail}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
      </div>
    </section>
  );
}
