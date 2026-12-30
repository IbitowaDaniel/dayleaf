"use client";

import { useEffect, useState } from "react";
import StreakSheet from "@/components/StreakSheet";
import Link from "next/link";
import { AnimatePresence } from "motion/react";

// Placeholder numbers until entries are saved
const streak = { current: 1, best: 3 };

export default function Today() {
  const [date, setDate] = useState<Date | null>(null);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);

  // Set in the browser so it uses the user's own time zone
  useEffect(() => setDate(new Date()), []);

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
          onChange={(e) => setText(e.target.value)}
          aria-label="Today's entry"
          placeholder="What happened today?"
          className="mt-4 min-h-64 w-full flex-1 resize-none bg-transparent font-serif text-lg leading-relaxed outline-none placeholder:text-muted"
        />
        <p className="text-right text-sm text-muted">{words} {words === 1 ? "word" : "words"}</p>
      </section>

<AnimatePresence>
  {open && <StreakSheet {...streak} onClose={() => setOpen(false)} />}
</AnimatePresence>
    </>
  );
}
