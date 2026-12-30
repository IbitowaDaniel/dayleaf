"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const MotionLink = motion.create(Link);
const smooth = { duration: 0.45, ease: [0.4, 0, 0.2, 1] } as const;

const tabs = [
  { href: "/", label: "Today", d: "M20 4C10 4 5 9 5 15c0 2 1 3 2 4 7 1 13-4 13-15ZM4 21c2-5 5-8 10-11" },
  { href: "/days", label: "Days", d: "M8 3h9a3 3 0 0 1 3 3v10M4 9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM8 12h4M8 16h2" },
  { href: "/goals", label: "Goals", d: "M12 21v-9M12 13C6 13 4 10 4 6c5 0 8 2 8 7ZM12 11c0-5 3-7 8-7 0 5-3 7-8 7ZM7 21h10" },
];

export default function BottomNav() {
  const path = usePathname();
  if (path === "/login") return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] flex justify-center">
      <nav className="pointer-events-auto flex gap-1 rounded-full bg-tile p-1.5 shadow-lg shadow-black/40">
        {tabs.map((tab) => {
          const active = path === tab.href;
          return (
            <MotionLink
              key={tab.href}
              href={tab.href}
              aria-label={tab.label}
              aria-current={active ? "page" : undefined}
              initial={false}
              animate={{ width: active ? 112 : 56 }}
              whileTap={{ scale: 0.96 }}
              transition={smooth}
              className={`flex h-12 items-center justify-center overflow-hidden rounded-full text-sm font-semibold transition-colors duration-500 ${
                active ? "bg-accent text-bg" : "bg-accent/0 text-muted"
              }`}
            >
              <svg viewBox="0 0 24 24" className="size-6 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d={tab.d} />
              </svg>
              <motion.span
                initial={false}
                animate={{ width: active ? "auto" : 0, opacity: active ? 1 : 0, marginLeft: active ? 8 : 0 }}
                transition={smooth}
                className="overflow-hidden whitespace-nowrap"
              >
                {tab.label}
              </motion.span>
            </MotionLink>
          );
        })}
      </nav>
    </div>
  );
}