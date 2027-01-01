"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.dataset.theme === "dark"), []);

  const toggle = () => {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("dayleaf-theme", theme);
    setDark(!dark);
  };

  return (
    <button role="switch" aria-checked={dark} onClick={toggle} className="ink mt-4 flex h-14 items-center justify-between bg-card px-4 text-xl">
      Dark mode
      <span className={`flex h-7 w-12 rounded-full border-2 border-ink p-0.5 ${dark ? "justify-end bg-mark" : "bg-tile"}`}>
        <span className="size-5 rounded-full bg-ink" />
      </span>
    </button>
  );
}