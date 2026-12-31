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
  const [show, setShow] = useState(false);
  const [help, setHelp] = useState(false);
  useEffect(() => setShow(!matchMedia("(display-mode: standalone)").matches), []);

  if (!show) return null;

  const install = async () => {
    if (!saved) return setHelp(true);
    await saved.prompt();
    saved = null;
  };

  return (
    <div className="ink mt-8 bg-card p-4">
      <button onClick={install} className="ink h-11 w-full bg-mark text-xl">Add to home screen</button>
      {help && (
        <p className="mt-3">iPhone: tap Share, then “Add to Home Screen”. Android: open the browser menu, then “Add to Home screen” or “Install app”.</p>
      )}
    </div>
  );
}