"use client";

import Link from "next/link";
import { useState } from "react";
import Confirm from "@/components/Confirm";
import Credit from "@/components/Credit";
import InstallCard from "@/components/InstallCard";
import ThemeToggle from "@/components/ThemeToggle";
import { forget } from "@/lib/device";
import { createClient } from "@/lib/supabase/client";

export default function Profile() {
  const [asking, setAsking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");

  const signOut = async () => {
    await createClient().auth.signOut();
    await forget();
    location.assign("/login");
  };

  const deleteAccount = async () => {
    setRemoving(false);
    const supabase = createClient();
    const { error } = await supabase.rpc("delete_account");
    if (error) return setError("Couldn’t delete your account. Try again.");
    await supabase.auth.signOut({ scope: "local" });
    await forget();
    location.assign("/login");
  };

  return (
    <>
      <Link href="/" className="flex h-11 items-center self-start text-xl">‹ Back</Link>
      <h1 className="text-center text-4xl">Profile</h1>
      <InstallCard />
      <ThemeToggle />
      <button
  onClick={async () => {
    await createClient().auth.updateUser({ data: { guided: false } });
    location.assign("/");
  }}
  className="mt-3 h-11 underline"
>
  Show the user guide again
</button>
      <button onClick={() => setAsking(true)} className="ink mt-6 h-12 bg-card text-xl">Sign out</button>
      <button onClick={() => setRemoving(true)} className="mt-1 h-11 text-danger underline">Delete account</button>
      {error && <p role="alert" className="text-center text-danger">{error}</p>}
      <Confirm open={asking} title="Do you really want to sign out?" action="Sign out" onConfirm={signOut} onCancel={() => setAsking(false)} />
      <Confirm open={removing} title="Delete your account and everything you’ve written? This can’t be undone." action="Delete" onConfirm={deleteAccount} onCancel={() => setRemoving(false)} />
      <Credit />
    </>
  );
}