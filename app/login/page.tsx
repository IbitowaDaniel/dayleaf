"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { createClient } from "@/lib/supabase/client";
import icon from "../icon.svg";

export default function Login() {
  const signIn = () =>
    createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback` },
    });

  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <Image src={icon} alt="" className="size-20" />
      <h1 className="mt-4 font-serif text-4xl">Dayleaf</h1>
      <p className="mt-2 text-muted">One page for every day.</p>
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={signIn}
        className="mt-10 h-12 w-full rounded-full bg-white font-semibold text-bg"
      >
        Continue with Google
      </motion.button>
      <p className="mt-6 text-sm text-muted">
        NB: Your notes and goals are encrypted on your device. The admin can’t read them in the database.
      </p>
    </div>
  );
}