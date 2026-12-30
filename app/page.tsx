"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Editor from "@/components/Editor";
import icon from "./icon.svg";

export default function Today() {
  const [day, setDay] = useState("");
  useEffect(() => setDay(new Date().toLocaleDateString("en-CA")), []);

  return (
    <>
      <header className="grid grid-cols-[4rem_1fr_4rem] items-center">
        <Image src={icon} alt="Dayleaf" className="size-10" />
        <h1 className="text-center font-serif text-3xl">Today</h1>
        <Link href="/profile" aria-label="Profile" className="grid size-11 place-items-center justify-self-end rounded-full bg-tile">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M5 20c1-6 13-6 14 0" />
          </svg>
        </Link>
      </header>
      {day && <Editor key={day} day={day} />}
    </>
  );
}