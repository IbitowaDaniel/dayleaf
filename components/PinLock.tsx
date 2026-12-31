"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import PinInput from "./PinInput";
import { checkPin, clearPin, hasPin } from "@/lib/lock";
import { createClient } from "@/lib/supabase/client";

export default function PinLock({ children }: { children: React.ReactNode }) {
  const onLogin = usePathname() === "/login";
  const [state, setState] = useState<"checking" | "locked" | "open">("checking");
  const [pin, setValue] = useState("");
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    setState(hasPin() ? "locked" : "open");
    let hiddenAt = 0;
    const watch = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hasPin() && Date.now() - hiddenAt > 30_000) setState("locked");
    };
    document.addEventListener("visibilitychange", watch);
    return () => document.removeEventListener("visibilitychange", watch);
  }, []);

  const type = async (value: string) => {
    setValue(value);
    setWrong(false);
    if (value.length < 4) return;
    if (await checkPin(value)) setState("open");
    else setWrong(true);
    setValue("");
  };

  const forgot = async () => {
    await createClient().auth.signOut();
    clearPin();
    location.assign("/login");
  };

  const covered = !onLogin && state !== "open";

  return (
    <>
      <div className="contents" inert={covered}>{children}</div>
      {covered && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-bg p-8 text-center">
          {state === "locked" && (
            <div className="w-full max-w-xs space-y-4">
              <h1 className="text-3xl">Enter your PIN</h1>
              <PinInput value={pin} label="4 digits" onChange={type} />
              {wrong && <p role="alert">Wrong PIN. Try again.</p>}
              <button onClick={forgot} className="h-11 underline">Forgot PIN? Sign out</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}