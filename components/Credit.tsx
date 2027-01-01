"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const PORTFOLIO = ""; // add your link when it's live
const choice = "ink flex h-14 w-full items-center justify-center text-xl";

export default function Credit() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <p className="mt-10 text-center text-muted">
        Designed and developed by{" "}
        <button type="button" onClick={() => setOpen(true)} className="text-ink underline">Daniel Ibitowa</button>
      </p>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-20 grid place-items-center bg-black/50 p-6">
            <motion.div role="dialog" aria-label="Daniel Ibitowa" onClick={(e) => e.stopPropagation()} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="ink w-full max-w-xs space-y-3 bg-card p-5 text-center">
              <p className="text-3xl">Daniel Ibitowa</p>
              <p className="text-muted">Product builder: design and development</p>
              {PORTFOLIO ? (
                <a href={PORTFOLIO} target="_blank" rel="noopener noreferrer" className={`${choice} bg-mark`}>Visit my portfolio</a>
              ) : (
                <p className={`${choice} bg-tile text-muted`}>Portfolio coming soon</p>
              )}
              <a href="https://wa.me/2347081327399" target="_blank" rel="noopener noreferrer" className={`${choice} bg-card`}>Message me on WhatsApp</a>
              <button type="button" onClick={() => setOpen(false)} className="h-11 underline">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}