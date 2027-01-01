"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void> };
let saved: InstallEvent | null = null;

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    saved = e as InstallEvent;
  });
}

export default function InstallCard() {
  const [device, setDevice] = useState<"" | "ios" | "other">("");
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if (matchMedia("(display-mode: standalone)").matches) return;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
    setDevice(ios ? "ios" : "other");
  }, []);

  if (!device) return null;

  const install = async () => {
    if (!saved) return setHelp(true);
    await saved.prompt();
    saved = null;
  };

  return (
    <div className="ink mt-4 bg-card p-4">
      <button onClick={install} className="ink h-11 w-full bg-mark text-xl">Install App</button>
      {help && (
        <p className="mt-3">
          {device === "ios"
            ? "Tap the Share button (a square with an arrow), then “Add to Home Screen”."
            : "Open your browser menu, then tap “Install app” or “Add to Home screen”."}
        </p>
      )}
    </div>
  );
}