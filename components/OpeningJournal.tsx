"use client";

import { motion } from "motion/react";

const lines = "bg-[repeating-linear-gradient(transparent_0_13px,var(--color-rule)_13px_15px)]";

export default function OpeningJournal({ error }: { error: string }) {
  return (
    <div data-locked className="my-auto flex flex-col items-center gap-8 text-center">
      <div className="relative h-32 w-48 [perspective:700px]" aria-hidden="true">
        <div className="absolute -inset-2 rounded-xl border-2 border-line bg-accent shadow-lg" />
        <div className="absolute inset-y-0 left-0 w-1/2 rounded-l-md border-2 border-line bg-card p-3"><div className={`h-full ${lines}`} /></div>
        <div className="absolute inset-y-0 right-0 w-1/2 rounded-r-md border-2 border-line bg-card p-3"><div className={`h-full ${lines}`} /></div>
        {[0, 0.5, 1].map((delay) => (
          <motion.div
            key={delay}
            className="absolute inset-y-0 right-0 w-1/2 origin-left rounded-r-md border-2 border-line bg-card p-3"
            initial={{ rotateY: 0, opacity: 0 }}
            animate={{ rotateY: -180, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.5, delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className={`h-full ${lines}`} />
          </motion.div>
        ))}
      </div>
      <p className="text-2xl">{error || "Opening your journal…"}</p>
    </div>
  );
}