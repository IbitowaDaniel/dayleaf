"use client";

import { motion } from "motion/react";

type Props = { current: number; best: number; onClose: () => void };

export default function StreakSheet({ current, best, onClose }: Props) {
  return (
    <motion.div
      className="fixed inset-0 z-10 flex items-end bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-label="Your streak"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.6 }}
        onDragEnd={(_, info) => (info.offset.y > 100 || info.velocity.y > 500) && onClose()}
        className="mx-auto w-full max-w-md rounded-t-[2.5rem] bg-card px-6 pt-3 pb-[calc(env(safe-area-inset-bottom)+2rem)] text-center"
      >
        <button onClick={onClose} aria-label="Close" className="h-11 w-24 text-3xl">⌄</button>
        <div className="mt-2 grid grid-cols-2 divide-x divide-tile">
          {[["Current streak", current], ["Best streak", best]].map(([label, n]) => (
            <div key={label}>
              <p className="text-5xl font-bold">{n} <span className="text-accent">⚡</span></p>
              <p className="mt-1 text-muted">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 font-semibold">Write a little each day to keep your streak growing.</p>
      </motion.div>
    </motion.div>
  );
}