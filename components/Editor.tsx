"use client";

import { useEffect, useRef, useState } from "react";
import { loadEntry, saveEntry, unsaved } from "@/lib/entries";

export default function Editor({ day }: { day: string }) {
  const [text, setText] = useState("");
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let active = true;
    setReady(false);
    loadEntry(day)
      .then((saved) => {
        if (!active) return;
        setText(saved);
        setReady(true);
      })
      .catch(() => active && setStatus("Couldn’t load. Refresh to try again."));

    const flush = () => { clearTimeout(timer.current); saveEntry(day); };
    window.addEventListener("online", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      active = false;
      window.removeEventListener("online", flush);
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [day]);

  const write = (value: string) => {
    setText(value);
    unsaved.set(day, value);
    setStatus("Saving…");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setStatus((await saveEntry(day)) ? "Saved" : "Not saved. Keep this page open.");
    }, 1000);
  };

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <section className="mt-6 flex flex-1 flex-col rounded-2xl bg-card p-5">
      <p className="font-semibold">
        {new Date(`${day}T00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </p>
      <textarea
        value={text}
        onChange={(e) => write(e.target.value)}
        disabled={!ready}
        aria-label="Journal entry"
        placeholder="What happened?"
        className="mt-4 min-h-64 w-full flex-1 resize-none bg-transparent font-serif text-lg leading-relaxed outline-none placeholder:text-muted"
      />
      <p className="flex justify-between text-sm text-muted">
        <span>{status}</span>
        <span>{words} {words === 1 ? "word" : "words"}</span>
      </p>
    </section>
  );
}