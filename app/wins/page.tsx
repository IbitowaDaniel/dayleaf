"use client";

import { useEffect, useState } from "react";
import Confirm from "@/components/Confirm";
import { createClient } from "@/lib/supabase/client";
import { AnimatePresence, motion } from "motion/react";
import { seal, unseal } from "@/lib/crypto";
import { cache } from "@/lib/cache";


type Win = { id: string; win_date: string; content: string; pinned: boolean };

const chip = "ink shrink-0 px-3 py-1";
const monthName = (m: string) => new Date(`2000-${m}-01T00:00`).toLocaleDateString("en", { month: "short" });

export default function Wins() {
  const [wins, setWins] = useState<Win[]>(() => cache.get("wins") ?? []);
  const [loaded, setLoaded] = useState(() => cache.has("wins"));
  const [text, setText] = useState("");
  const [editing, setEditing] = useState("");
  const [deleting, setDeleting] = useState("");
  const [message, setMessage] = useState("");
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [picking, setPicking] = useState(false);

  const load = async () => {
    const { data, error } = await createClient().from("wins").select("id, win_date, content, pinned").order("win_date", { ascending: false });
    if (error) return setMessage("Couldn’t load your wins.");
    const list = await Promise.all(data.map(async (w) => ({ ...w, content: await unseal(w.content) })));
    cache.set("wins", list);
    setWins(list);
    setLoaded(true);
  };
  useEffect(() => { load(); }, []);

  const finish = (error: unknown) => {
    setMessage(error ? "That didn’t save. Try again." : "");
    if (!error) load();
    return !error;
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content) return;
    const sealed = await seal(content);
    const table = createClient().from("wins");
    const { error } = editing
      ? await table.update({ content: sealed }).eq("id", editing)
      : await table.insert({ content: sealed, win_date: new Date().toLocaleDateString("en-CA") });
    if (finish(error)) { setText(""); setEditing(""); }
  };

  const togglePin = async (win: Win) => {
    if (!win.pinned && wins.filter((w) => w.pinned).length >= 5) {
      return setMessage("You can pin 5 wins. Unpin one first.");
    }
    const { error } = await createClient().from("wins").update({ pinned: !win.pinned }).eq("id", win.id);
    finish(error);
  };

  const remove = async () => {
    const id = deleting;
    setDeleting("");
    const { error } = await createClient().from("wins").delete().eq("id", id);
    finish(error);
  };

  const years = [...new Set(wins.map((w) => w.win_date.slice(0, 4)))];
  const months = [...new Set(wins.filter((w) => w.win_date.startsWith(year)).map((w) => w.win_date.slice(5, 7)))];
  const shown = wins
    .filter((w) => w.win_date.startsWith(year) && (!month || w.win_date.slice(5, 7) === month) && (!onlyPinned || w.pinned))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <>
      <h1 className="text-center text-4xl">Wins</h1>

      <div className="ink mt-4 flex -rotate-1 items-center gap-3 bg-blush p-4">
        <svg viewBox="0 0 64 64" className="size-16 shrink-0" fill="#d9693a" stroke="#2d2a26" strokeWidth="3" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 14H8c0 12 5 17 13 17M46 14h10c0 12-5 17-13 17" fill="none" />
          <path d="M18 8h28v18a14 14 0 0 1-28 0ZM28 39h8v10h-8ZM19 49h26v8H19Z" />
        </svg>
        <p className="text-2xl leading-7">Remember, no win is too small. A win is a win.</p>
      </div>

      <form data-tour="win" onSubmit={save} className="ink mt-6 flex gap-2 bg-card p-2">
        <input value={text} onChange={(e) => setText(e.target.value)} required placeholder="Share today’s win" aria-label="Your win" className="min-w-0 flex-1 bg-transparent px-2 text-xl outline-none" />
        <button className="ink bg-mark px-4 py-1">{editing ? "Save" : "Add"}</button>
      </form>
      {message && <p role="alert" className="mt-2 text-center">{message}</p>}

      <div className="mt-6 flex items-center justify-between gap-3">
        <div className="ink relative flex bg-card p-1">
          <motion.span
            className="absolute inset-y-1 left-1 w-20 rounded-md bg-mark"
            initial={false}
            animate={{ x: onlyPinned ? "100%" : "0%" }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
          />
          {[false, true].map((pinned) => (
            <button key={String(pinned)} onClick={() => setOnlyPinned(pinned)} aria-pressed={onlyPinned === pinned} className="relative h-10 w-20">
              {pinned ? "Pinned" : "All"}
            </button>
          ))}
        </div>
        <button onClick={() => setPicking(true)} className="ink h-12 bg-card px-4">
          {year ? `${month ? monthName(month) + " " : ""}${year}` : "Any date"} ▾
        </button>
      </div>

      <AnimatePresence>
        {picking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPicking(false)} className="fixed inset-0 z-20 flex items-end bg-ink/50">
            <motion.div role="dialog" aria-label="Filter by date" onClick={(e) => e.stopPropagation()} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.4, ease: "easeOut" }} className="mx-auto max-h-[80dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-ink bg-card p-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
              <p className="text-2xl">Year</p>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {["", ...years].map((y) => (
                  <button key={y} onClick={() => { setYear(y); setMonth(""); }} className={`ink h-11 ${year === y ? "bg-mark" : "bg-card"}`}>
                    {y || "Any"}
                  </button>
                ))}
              </div>

              {year && (
                <>
                  <p className="mt-5 text-2xl">Month</p>
                  <div className="mt-2 grid grid-cols-4 gap-3">
                    {["", ...months.slice().sort()].map((m) => (
                      <button key={m} onClick={() => setMonth(m)} className={`ink h-11 ${month === m ? "bg-mark" : "bg-card"}`}>
                        {m ? monthName(m) : "All"}
                      </button>
                    ))}
                  </div>
                </>
              )}

              <button onClick={() => setPicking(false)} className="ink mt-6 h-12 w-full bg-accent text-xl text-white">Show wins</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div key={String(onlyPinned)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }} className="mt-6 space-y-6">
        {loaded && !shown.length && (
          <div className="rounded-2xl border-2 border-dashed border-ink/40 bg-card/60 px-6 py-10 text-center">
            <p className="mx-auto grid size-16 -rotate-6 place-items-center rounded-full bg-blush text-4xl text-accent">
              {onlyPinned ? "☆" : "✎"}
            </p>
            <p className="mt-4 text-2xl">
              {year ? "Nothing for this date" : onlyPinned ? "No favourites yet" : "Your first win goes here"}
            </p>
            <p className="mt-1 text-muted">
              {year ? "Try another month or year." : onlyPinned ? "Tap the star on a win to keep it close. You can pin five." : "Got out of bed? Sent that message? It counts."}
            </p>
          </div>
        )}
        {shown.map((w) => (
          <article key={w.id} className="ink bg-card p-4 odd:rotate-1 even:-rotate-1">
            <p className="text-xl break-words">{w.content}</p>
            <p className="mt-2 flex items-center gap-4 text-muted">
              <span className="mr-auto">{new Date(`${w.win_date}T00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
              <button onClick={() => togglePin(w)} aria-label={w.pinned ? "Unpin" : "Pin"} className={`h-11 w-8 text-2xl ${w.pinned ? "text-accent" : ""}`}>{w.pinned ? "★" : "☆"}</button>
              <button onClick={() => { setEditing(w.id); setText(w.content); scrollTo(0, 0); }}>Edit</button>
              <button onClick={() => setDeleting(w.id)}>Delete</button>
            </p>
          </article>
        ))}
      </motion.div>

      <Confirm open={!!deleting} title="Delete this win?" action="Delete" onCancel={() => setDeleting("")} onConfirm={remove} />
    </>
  );
}