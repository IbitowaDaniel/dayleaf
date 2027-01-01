"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Editor from "@/components/Editor";


export default function Today() {
  const [day, setDay] = useState(() => new Date().toLocaleDateString("en-CA"));

  useEffect(() => {
    const update = () => setDay(new Date().toLocaleDateString("en-CA"));
    update();
    const timer = setInterval(update, 10_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <header className="flex items-center justify-between">
        <h1 className="text-4xl">Today</h1>
        <Link data-tour="me" href="/profile" className="ink rotate-3 bg-mark px-3 py-2">Profile</Link>
      </header>
      {day ? <Editor key={day} day={day} /> : <p className="mt-10 text-center">Opening your page…</p>}
    </>
  );
}