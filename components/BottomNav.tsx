"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import "./InstallCard";


const tabs = [
  ["/", "Today", "M4 20l1-5L16 4l4 4L9 19ZM14 6l4 4"],
  ["/days", "Days", "M4 6h16v14H4ZM4 10h16M8 3v5M16 3v5"],
  ["/wins", "Wins", "M7 4h10v6a5 5 0 0 1-10 0ZM7 6H4c0 4 1 5 4 5M17 6h3c0 4-1 5-4 5M12 15v5M8 20h8"],
];

export default function BottomNav() {
  const path = usePathname();
  if (path === "/login" || path === "/profile" || path === "/privacy") return null;

  return (
    <nav className="ink fixed inset-x-6 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] mx-auto flex max-w-sm bg-card p-1">
      {tabs.map(([href, label, d]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="relative grid h-12 flex-1 place-items-center text-xl">
          <motion.span
            className="absolute inset-x-3 top-3 bottom-2 origin-left -rotate-2 rounded-sm bg-mark"
            initial={false}
            animate={{ scaleX: path === href ? 1 : 0 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
          />
          <span className="relative flex items-center gap-2">
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
  {label}
</span>
        </Link>
      ))}
    </nav>
  );
}