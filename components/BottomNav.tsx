"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

const tabs = [["/", "Today"], ["/days", "Days"], ["/wins", "Wins"]];

export default function BottomNav() {
  const path = usePathname();
  if (path === "/login" || path === "/profile") return null;

  return (
    <nav className="ink fixed inset-x-6 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] mx-auto flex max-w-sm bg-card p-1">
      {tabs.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className="relative grid h-12 flex-1 place-items-center text-xl">
          <motion.span
            className="absolute inset-x-3 top-3 bottom-2 origin-left -rotate-2 rounded-sm bg-mark"
            initial={false}
            animate={{ scaleX: path === href ? 1 : 0 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
          />
          <span className="relative">{label}</span>
        </Link>
      ))}
    </nav>
  );
}