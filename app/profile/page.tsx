"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PinInput from "@/components/PinInput";
import { clearPin, hasPin, setPin } from "@/lib/lock";
import Confirm from "@/components/Confirm";
import { createClient } from "@/lib/supabase/client";
import InstallCard from "@/components/InstallCard";
import Credit from "@/components/Credit";

export default function Profile() {
  const [asking, setAsking] = useState(false);
  const [locked, setLocked] = useState(false);
const [first, setFirst] = useState("");
const [second, setSecond] = useState("");
const [removing, setRemoving] = useState(false);
const [error, setError] = useState("");

const deleteAccount = async () => {
  setRemoving(false);
  const supabase = createClient();
  const { error } = await supabase.rpc("delete_account");
  if (error) return setError("Couldn’t delete your account. Try again.");
  await supabase.auth.signOut({ scope: "local" });
  clearPin();
  location.assign("/login");
};

useEffect(() => setLocked(hasPin()), []);

const turnOn = async () => {
  await setPin(first);
  setFirst(""); setSecond(""); setLocked(true);
};
  const signOut = async () => {
    await createClient().auth.signOut();
    clearPin();
    location.assign("/login");
  };

  return (
    <>
      <Link href="/" className="flex h-11 items-center self-start text-xl">‹ Back</Link>
      <h1 className="text-center text-4xl">Me</h1>
      <InstallCard />
      <div className="ink mt-8 space-y-3 bg-card p-4">
  <h2 className="text-2xl">App lock: {locked ? "On" : "Off"}</h2>
  {locked ? (
    <button onClick={() => { clearPin(); setLocked(false); }} className="ink h-11 w-full bg-tile">Turn off</button>
  ) : (
    <>
      <PinInput value={first} label="New PIN" onChange={setFirst} />
      <PinInput value={second} label="Repeat PIN" onChange={setSecond} />
      <button disabled={first.length < 4 || first !== second} onClick={turnOn} className="ink h-11 w-full bg-mark disabled:opacity-50">Turn on</button>
    </>
  )}
</div>
      <button onClick={() => setAsking(true)} className="ink mt-10 h-12 bg-card text-xl">Sign out</button>
      <button onClick={() => setRemoving(true)} className="mt-1 h-11 text-accent underline">Delete account</button>
{error && <p role="alert" className="text-center">{error}</p>}
<Confirm open={removing} title="Delete your account and everything you’ve saved? This can’t be undone." action="Delete" onConfirm={deleteAccount} onCancel={() => setRemoving(false)} />
      <Confirm open={asking} title="Do you really want to sign out?" action="Sign out" onConfirm={signOut} onCancel={() => setAsking(false)} />
   <Credit />
    </>
  );
}