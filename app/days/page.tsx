"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import Editor from "@/components/Editor";
import { loadMonth } from "@/lib/entries";
import { createClient } from "@/lib/supabase/client";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const select = "h-11 rounded-full bg-tile px-4 text-base";
const pad = (n: number) => String(n).padStart(2, "0");

export default function Days() {
  const [today, setToday] = useState("");
  const [joined, setJoined] = useState("");
  const [year, setYear] = useState(0);
  const [month, setMonth] = useState(0);
  const [selected, setSelected] = useState("");
  const [entries, setEntries] = useState<{ entry_date: string; content: string }[]>([]);
  const [error, setError] = useState("");

  const prefix = `${year}-${pad(month + 1)}`;
  const length = new Date(year, month + 1, 0).getDate();

  useEffect(() => {
    const now = new Date();
    setToday(now.toLocaleDateString("en-CA"));
    setYear(now.getFullYear());
    setMonth(now.getMonth());

    createClient().auth.getSession().then(({ data }) => {
      const created = data.session?.user.created_at;
      if (created) setJoined(new Date(created).toLocaleDateString("en-CA"));
    });

    // The hash lets the phone's back button return to the grid
    const sync = () => setSelected(location.hash.slice(1));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!year || selected) return;
    let active = true;
    setEntries([]);
    setError("");
    loadMonth(prefix, length)
      .then((data) => active && setEntries(data))
      .catch(() => active && setError("Couldn’t load your entries."));
    return () => { active = false; };
  }, [year, prefix, length, selected]);

  if (selected) {
    return (
      <>
        <button onClick={() => history.back()} className="h-11 self-start font-semibold">‹ All days</button>
        <Editor key={selected} day={selected} />
      </>
    );
  }

  if (!today || !joined) return null;

  const [joinYear, joinMonth] = joined.split("-").map(Number);
  const [thisYear, thisMonth] = today.split("-").map(Number);
  const firstMonth = (y: number) => (y === joinYear ? joinMonth - 1 : 0);
  const lastMonth = (y: number) => (y === thisYear ? thisMonth - 1 : 11);

  const written = new Set(entries.map((e) => e.entry_date));
  const days = Array.from({ length }, (_, i) => `${prefix}-${pad(i + 1)}`)
    .filter((day) => day >= joined && day <= today);
  const open = (day: string) => { location.hash = day; };

  const changeYear = (y: number) => {
    setYear(y);
    setMonth(Math.min(Math.max(month, firstMonth(y)), lastMonth(y)));
  };

  return (
    <>
      <h1 className="text-center font-serif text-3xl">Days</h1>

      <div className="mt-6 flex justify-center gap-2">
        <select aria-label="Month" className={select} value={month} onChange={(e) => setMonth(Number(e.target.value))}>
          {months.map((name, i) =>
            i >= firstMonth(year) && i <= lastMonth(year) ? <option key={name} value={i}>{name}</option> : null
          )}
        </select>
        <select aria-label="Year" className={select} value={year} onChange={(e) => changeYear(Number(e.target.value))}>
          {Array.from({ length: thisYear - joinYear + 1 }, (_, i) => thisYear - i).map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>

      <div className="mt-6 grid grid-cols-6 gap-2">
        {days.map((day) => (
          <motion.button
            key={day}
            whileTap={{ scale: 0.94 }}
            onClick={() => open(day)}
            className={`aspect-square rounded-xl ${
              written.has(day) ? "bg-accent font-semibold text-bg" : "bg-tile/40 text-muted/60"
            } ${day === today ? "ring-2 ring-white" : ""}`}
          >
            {Number(day.slice(8))}
          </motion.button>
        ))}
      </div>

      {error && <p className="mt-6 text-center text-muted">{error}</p>}

      <div className="mt-8 space-y-6">
        {entries.map((e) => (
          <button key={e.entry_date} onClick={() => open(e.entry_date)} className="block w-full border-l-4 border-accent pl-4 text-left">
            <p className="line-clamp-3 font-serif text-lg">{e.content}</p>
            <p className="mt-2 text-sm font-semibold">
              {new Date(`${e.entry_date}T00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long" })}
            </p>
          </button>
        ))}
      </div>
    </>
  );
}