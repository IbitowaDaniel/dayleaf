"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Today", d: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" },
  { href: "/days", label: "Days", d: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" },
  { href: "/goals", label: "Goals", d: "M5 21V4h13l-3 4 3 4H5" },
  { href: "/profile", label: "Profile", d: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c0-8 16-8 16 0" },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 mx-auto flex max-w-md bg-bg pb-[env(safe-area-inset-bottom)]">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={path === t.href ? "page" : undefined}
          className="flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs aria-[current=page]:text-accent"
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={t.d} />
          </svg>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
