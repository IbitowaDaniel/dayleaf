"use client";

import { useEffect, useState } from "react";
import Editor from "@/components/Editor";
import { loadMonth } from "@/lib/entries";
import { createClient } from "@/lib/supabase/client";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Days() {
  const [today, setToday] = useState("");
  const [months, setMonths] = useState<string[]>([]);
  const [month, setMonth] = useState("");
  const [written, setWritten] = useState(new Set<string>());
  const [selected, setSelected] = useState("");
  const [missed, setMissed] = useState("");

  useEffect(() => {
    const now = new Date().toLocaleDateString("en-CA");
    setToday(now);
    setMonth(now.slice(0, 7));

    createClient().auth.getSession().then(({ data }) => {
      const joined = new Date(data.session?.user.created_at ?? Date.now());
      const list: string[] = [];
      const d = new Date(joined.getFullYear(), joined.getMonth(), 1);
      while (d <= new Date()) {
        list.push(d.toLocaleDateString("en-CA").slice(0, 7));
        d.setMonth(d.getMonth() + 1);
      }
      setMonths(list.reverse());
    });

    const sync = () => setSelected(location.hash.slice(1));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!month || selected) return;
    const [y, m] = month.split("-").map(Number);
    let active = true;
    setMissed("");
    loadMonth(month, new Date(y, m, 0).getDate())
      .then((data) => active && setWritten(new Set(data.map((e) => e.entry_date))))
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

  return (
    <>
      <h1 className="text-center text-4xl">Days</h1>

      <div className="mt-4 flex gap-3 overflow-x-auto p-1">
        {months.map((value) => {
          const date = new Date(`${value}-01T00:00`);
          return (
            <button key={value} onClick={() => setMonth(value)} className={`ink shrink-0 px-4 py-1 ${value === month ? "bg-mark" : "bg-card"}`}>
              <span className="block text-xl">{date.toLocaleDateString("en", { month: "short" })}</span>
              <span className="block text-sm">{date.getFullYear()}</span>
            </button>
          );
        })}
      </div>

      <div className="ink mt-4 grid grid-cols-7 gap-1 bg-card p-3">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="text-center text-muted">{d}</span>)}
        {Array.from({ length }, (_, i) => {
          const day = `${month}-${pad(i + 1)}`;
          const column = (offset + i) % 7;
          const has = written.has(day);
          return (
            <div key={day} className="relative" style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}>
              <button
                disabled={day > today}
                onClick={() => (has || day === today ? (location.hash = day) : setMissed(day))}
                className={`aspect-square w-full rounded-lg disabled:opacity-20 ${has ? "border-2 border-ink bg-mark" : "bg-tile text-muted"} ${day === today ? "ring-2 ring-accent" : ""}`}
              >
                {i + 1}
              </button>
              {missed === day && (
                <p role="alert" className={`absolute top-full z-10 mt-2 w-max max-w-48 rounded-md border border-ink bg-white px-3 py-2 shadow-lg ${column < 2 ? "left-0" : column > 4 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>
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