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
     <button onClick={install} className="ink h-11 w-full bg-mark text-xl">Install as Mobile App</button>
{help && (
  <div className="mt-3 text-left">
    <p>These are the steps to follow to install Dayleaf as a mobile app:</p>
    <ol className="mt-2 list-decimal space-y-1 pl-5">
      {(device === "ios"
        ? [
            "Tap the Share button (a square with an arrow pointing up). If you don’t see it, tap ••• first.",
            "Scroll down the list, or tap View More.",
            "Tap “Add to Home Screen”.",
            "Tap “Add” at the top right.",
          ]
        : [
            "Tap your browser’s menu (⋮ or ☰).",
            "Tap “Install app” or “Add to Home screen”.",
            "Tap “Install” or “Add” to confirm.",
            "Find the Dayleaf leaf icon on your home screen.",
          ]
      ).map((text) => <li key={text}>{text}</li>)}
    </ol>
  </div>
)}
    </div>
  );
}