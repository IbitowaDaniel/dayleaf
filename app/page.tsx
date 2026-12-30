"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import StreakSheet from "@/components/StreakSheet";
import { loadEntry, saveEntry, unsaved } from "@/lib/entries";

// Placeholder until we calculate real streaks
const streak = { current: 1, best: 3 };

export default function Today() {
  const [date, setDate] = useState<Date | null>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const day = date?.toLocaleDateString("en-CA"); // YYYY-MM-DD, local time

  useEffect(() => setDate(new Date()), []);

  useEffect(() => {
    if (!day) return;
    loadEntry(day)
      .then((saved) => { setText(saved); setReady(true); })
      .catch(() => setStatus("Couldn’t load. Refresh to try again."));

    const flush = () => { clearTimeout(timer.current); saveEntry(day); };
    window.addEventListener("online", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("online", flush);
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [day]);

  const write = (value: string) => {
    setText(value);
    if (!day) return;
    unsaved.set(day, value);
    setStatus("Saving…");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setStatus((await saveEntry(day)) ? "Saved" : "Not saved. Keep this page open.");
    }, 1000);
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <>
      <header className="grid grid-cols-[4rem_1fr_4rem] items-center">
        <button onClick={() => setOpen(true)} aria-label="Show streak" className="flex h-11 items-center gap-1 font-semibold">
          <span className="text-2xl text-accent">⚡</span>
          {streak.current}
        </button>
        <h1 className="text-center font-serif text-3xl">Today</h1>
        <Link href="/profile" aria-label="Profile" className="grid size-11 place-items-center justify-self-end rounded-full bg-tile">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5 20c1-6 13-6 14 0" />
          </svg>
        </Link>
      </header>

      <section className="mt-6 flex flex-1 flex-col rounded-2xl bg-card p-5">
        <p className="min-h-6 font-semibold">
          {date?.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
        <textarea
          value={text}
          onChange={(e) => write(e.target.value)}
          disabled={!ready}
          aria-label="Today’s entry"
          placeholder="What happened today?"
          className="mt-4 min-h-64 w-full flex-1 resize-none bg-transparent font-serif text-lg leading-relaxed outline-none placeholder:text-muted"
        />
        <p className="flex justify-between text-sm text-muted">
          <span>{status}</span>
          <span>{words} {words === 1 ? "word" : "words"}</span>
        </p>
      </section>

      <AnimatePresence>
        {open && <StreakSheet {...streak} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}