"use client";

import { useEffect, useState } from "react";
import Editor from "@/components/Editor";
import { loadMonth } from "@/lib/entries";
import { createClient } from "@/lib/supabase/client";
import { cache } from "@/lib/cache";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Days() {
 const [today] = useState(() => new Date().toLocaleDateString("en-CA"));
const [months, setMonths] = useState<string[]>(() => cache.get("months") ?? []);
const [month, setMonth] = useState(() => today.slice(0, 7));
const [written, setWritten] = useState<Set<string>>(() => cache.get(`month:${today.slice(0, 7)}`) ?? new Set());
const [selected, setSelected] = useState(() => location.hash.slice(1));
const [missed, setMissed] = useState("");

useEffect(() => {
  createClient().auth.getSession().then(({ data }) => {
    const joined = new Date(data.session?.user.created_at ?? Date.now());
    const list: string[] = [];
    const d = new Date(joined.getFullYear(), joined.getMonth(), 1);
    while (d <= new Date()) {
      list.push(d.toLocaleDateString("en-CA").slice(0, 7));
      d.setMonth(d.getMonth() + 1);
    }
    list.reverse();
    cache.set("months", list);
    setMonths(list);
  });

  const sync = () => setSelected(location.hash.slice(1));
  window.addEventListener("hashchange", sync);
  return () => window.removeEventListener("hashchange", sync);
}, []);

useEffect(() => {
  if (selected) return;
  const [y, m] = month.split("-").map(Number);
  let active = true;
  setMissed("");
  setWritten(cache.get(`month:${month}`) ?? new Set());
  loadMonth(month, new Date(y, m, 0).getDate())
    .then((data) => {
      const days = new Set(data.map((e) => e.entry_date));
      cache.set(`month:${month}`, days);
      if (active) setWritten(days);
    })
    .catch(() => {});
  return () => { active = false; };
}, [month, selected]);

useEffect(() => {
  if (!missed) return;
  const timer = setTimeout(() => setMissed(""), 2500);
  return () => clearTimeout(timer);
}, [missed]);

  if (selected) {
    return (
      <>
        <button onClick={() => history.back()} className="h-11 self-start text-xl">‹ Calendar</button>
        <Editor key={selected} day={selected} />
      </>
    );
  }

  if (!month) return null;

  const [y, m] = month.split("-").map(Number);
  const offset = new Date(y, m - 1, 1).getDay();
  const length = new Date(y, m, 0).getDate();

  const index = months.indexOf(month);
  const older = months[index + 1];
  const newer = index > 0 ? months[index - 1] : undefined;
  const arrow = "ink size-12 bg-card grid place-items-center disabled:opacity-30";

  return (
    <>
      <h1 className="text-center text-4xl">Days</h1>

      <div className="mt-4 flex items-center justify-between">
        <button aria-label="Previous month" disabled={!older} onClick={() => older && setMonth(older)} className={arrow}>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <p aria-live="polite" className="text-2xl">
          {new Date(y, m - 1).toLocaleDateString("en", { month: "long", year: "numeric" })}
        </p>
        <button aria-label="Next month" disabled={!newer} onClick={() => newer && setMonth(newer)} className={arrow}>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div data-tour="calendar" className="ink mt-4 grid grid-cols-7 gap-1 bg-card p-3">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="text-center text-muted">{d}</span>)}
        {Array.from({ length }, (_, i) => {
          const day = `${month}-${pad(i + 1)}`;
          const column = (offset + i) % 7;
          const has = written.has(day);
          return (
            <div key={day} className="relative" style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}>
              <button
                data-tour={day === today ? "today" : undefined}
                disabled={day > today}
                onClick={() => (has || day === today ? (location.hash = day) : setMissed(day))}
                className={`aspect-square w-full rounded-lg disabled:opacity-20 ${has ? "border-2 border-ink bg-mark" : "bg-tile text-muted"} ${day === today ? "ring-2 ring-accent" : ""}`}
              >
                {i + 1}
              </button>
              {missed === day && (
                <p role="alert" className={`absolute top-full z-10 mt-2 w-max max-w-48 rounded-md border border-ink bg-card px-3 py-2 shadow-lg ${column < 2 ? "left-0" : column > 4 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>
                  <span className="mr-2 inline-block rounded-sm bg-accent px-2 text-white">!</span>
                  You didn’t record this day
                </p>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}