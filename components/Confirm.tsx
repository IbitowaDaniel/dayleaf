"use client";

import { AnimatePresence, motion } from "motion/react";

type Props = { open: boolean; title: string; action: string; onConfirm: () => void; onCancel: () => void };

export default function Confirm({ open, title, action, onConfirm, onCancel }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-20 grid place-items-center bg-black/50 p-6">
          <div role="alertdialog" aria-label={title} className="ink w-full max-w-xs bg-card p-5 text-center">
            <p className="text-2xl">{title}</p>
            <div className="mt-5 flex gap-3">
              <button onClick={onCancel} className="ink h-11 flex-1 bg-tile">Cancel</button>
              <button onClick={onConfirm} className="ink h-11 flex-1 bg-accent text-white">{action}</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}