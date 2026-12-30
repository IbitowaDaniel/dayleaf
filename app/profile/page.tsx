"use client";

import { createClient } from "@/lib/supabase/client";

export default function Profile() {
  const signOut = async () => {
    await createClient().auth.signOut();
    location.assign("/login");
  };

  return (
    <>
      <h1 className="text-center font-serif text-3xl">Profile</h1>
      <button onClick={signOut} className="mt-10 h-12 rounded-full bg-tile font-semibold">
        Sign out
      </button>
    </>
  );
}