"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Confirm from "./Confirm";
import OpeningJournal from "./OpeningJournal";
import { newRaw, openVault, toKey, useKey as setKey, wrap, type Vault } from "@/lib/crypto";
import { forget, recall, remember } from "@/lib/device";
import { encryptOld } from "@/lib/migrate";
import { createClient } from "@/lib/supabase/client";
import LockNote from "./LockNote";

const field = "ink h-12 w-full bg-card px-4 text-xl";
const button = "ink h-12 w-full bg-mark text-xl disabled:opacity-50";

export default function VaultGate({ children }: { children: React.ReactNode }) {
  const onLogin = ["/login", "/privacy"].includes(usePathname());
  const [step, setStep] = useState<"loading" | "setup" | "unlock" | "open">("loading");
  const [vault, setVault] = useState<Vault>();
  const [user, setUser] = useState("");
  const [secret, setSecret] = useState("");
  const [again, setAgain] = useState("");
  const [keep, setKeep] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const enter = async (key: CryptoKey) => {
    setKey(key);
    await encryptOld();
    setStep("open");
  };

  useEffect(() => {
    if (onLogin) return;
    (async () => {
      const db = createClient();
      const { data: auth } = await db.auth.getSession();
      const id = auth.session!.user.id;
      setUser(id);
      const { data, error } = await db.from("vaults").select("salt, pass_box").maybeSingle();
      if (error) throw error;
      if (!data) return setStep("setup");
      setVault(data);
      const saved = await recall().catch(() => undefined);
      if (saved?.user === id) await enter(saved.key);
      else setStep("unlock");
    })().catch(() => setError("Couldn’t load your journal. Check your connection and refresh."));
  }, [onLogin]);

  if (onLogin || step === "open") return <>{children}</>;
  if (step === "loading") return <OpeningJournal error={error} />;

  const creating = step === "setup";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (creating && secret.length < 10) return setError("Use at least 10 characters.");
    if (creating && secret !== again) return setError("Those don’t match.");
    setBusy(true);
    try {
      let raw: string;
      if (creating) {
        raw = newRaw();
        const made = await wrap(raw, secret);
        const { error } = await createClient().from("vaults").insert(made);
        if (error) return setError("Couldn’t save. Try again.");
        setVault(made);
      } else {
        raw = await openVault(secret, vault!);
      }
      const key = await toKey(raw);
      if (keep) await remember({ user, key }).catch(() => { });
      await enter(key);
    } catch {
      setError("That didn’t work. Check it and try again.");
    } finally {
      setBusy(false);
    }
  };

  const startOver = async () => {
    setResetting(false);
    const db = createClient();
    const { error } = await db.rpc("delete_account");
    if (error) return setError("Couldn’t reset. Try again.");
    await db.auth.signOut({ scope: "local" });
    await forget();
    location.assign("/login");
  };

  return (
    <form data-locked onSubmit={submit} className="my-auto space-y-4 text-center">
      <h1 className="text-3xl">{creating ? "Create your passphrase" : "Unlock your journal"}</h1>
      <p>{creating ? "Your passphrase encrypts your data on this platform and protects your privacy." : "Enter your passphrase."}</p>
      <input type={creating ? "text" : "password"} autoCapitalize="none" autoComplete="off" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder={creating ? "Create one (10+ characters)" : "Passphrase"} aria-label="Passphrase" className={field} />
      {creating && (
        <>
          <input autoCapitalize="none" autoComplete="off" value={again} onChange={(e) => setAgain(e.target.value)} placeholder="Type it again" aria-label="Repeat passphrase" className={field} />
          <p className="text-left">
            <strong>Save it somewhere safe.</strong> If you forget it, your writing can’t be recovered.{" "}
            <a href="/privacy#passphrase" target="_blank" className="underline">Learn why</a>
          </p>

        </>
      )}
      <label className="flex items-center justify-center gap-2">
        <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="size-5" />
        Remember on this device
      </label>
      {error && <p role="alert" className="text-left text-red-600">{error}</p>}
      <button disabled={busy} className={button}>{busy ? "Please wait…" : creating ? "Continue" : "Unlock"}</button>
      {!creating && (
        <button type="button" onClick={() => setResetting(true)} className="h-11 underline">Forgot passphrase?</button>
      )}
      <LockNote />
      <Confirm open={resetting} title="Your writing can’t be recovered. Delete your account and start over?" action="Delete" onConfirm={startOver} onCancel={() => setResetting(false)} />
    </form>
  );
}