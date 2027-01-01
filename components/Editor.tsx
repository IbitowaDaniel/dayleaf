"use client";

import { useEffect, useRef, useState } from "react";
import { loadEntry, saveEntry, unsaved } from "@/lib/entries";
import { AnimatePresence, motion } from "motion/react";
import { cache } from "@/lib/cache";

export default function Editor({ day }: { day: string }) {
 const id = `entry:${day}`;
const [text, setText] = useState<string>(() => unsaved.get(day) ?? cache.get(id) ?? "");
const [ready, setReady] = useState(() => cache.has(id));
const [status, setStatus] = useState("");
const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
const typed = useRef(false);
const isToday = () => day === new Date().toLocaleDateString("en-CA");
const locked = !isToday();

useEffect(() => {
  let active = true;
  loadEntry(day)
    .then((saved) => {
      if (!active || typed.current) return;
      cache.set(id, saved);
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
}, [day, id]);

const write = (value: string) => {
  if (!isToday()) return setStatus("This day is now locked.");
  typed.current = true;
  setText(value);
  cache.set(id, value);
  unsaved.set(day, value);
  setStatus("Saving…");
  clearTimeout(timer.current);
  timer.current = setTimeout(async () => {
    setStatus((await saveEntry(day)) ? "Saved" : "Not saved. Keep this page open.");
  }, 1000);
};

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
   <section data-tour="page" className="ink relative mt-6 flex flex-1 flex-col bg-card p-4">
  <p className="border-b-2 border-accent pb-2 text-xl">
    {new Date(`${day}T00:00`).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
  </p>
  <textarea
    value={text}
    onChange={(e) => write(e.target.value)}
    disabled={!ready}
    readOnly={locked}
    aria-label="Journal entry"
    placeholder={!ready ? "" : locked ? "Nothing written." : "Document today…"}
    className="min-h-64 w-full flex-1 resize-none bg-[repeating-linear-gradient(transparent_0_31px,var(--color-rule)_31px_32px)] bg-local text-xl leading-8 outline-none"
  />
  <p className="flex justify-between pt-2 text-muted">
    <span>{status}</span>
    <span>{words} {words === 1 ? "word" : "words"}</span>
  </p>
  <AnimatePresence>
    {(locked || status === "Saved") && (
      <motion.span
        initial={{ opacity: 0, scale: 1.4 }}
        animate={{ opacity: 0.8, scale: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="pointer-events-none absolute right-4 bottom-12 -rotate-12 rounded-md border-4 border-double border-accent px-3 text-2xl text-accent uppercase"
      >
        {locked ? "Sealed" : "Inked"}
      </motion.span>
    )}
  </AnimatePresence>
</section>
  );
}