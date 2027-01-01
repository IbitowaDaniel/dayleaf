"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { newRaw, openVault, toKey, useKey as setKey, wrap, type Vault } from "@/lib/crypto";
import { recall, remember } from "@/lib/device";
import { encryptOld } from "@/lib/migrate";
import { createClient } from "@/lib/supabase/client";
import OpeningJournal from "./OpeningJournal";

const field = "ink h-12 w-full bg-card px-4 text-xl";
const button = "ink h-12 w-full bg-mark text-xl disabled:opacity-50";

function Copy({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="ink bg-card p-3">
      <p className="text-muted">{label}</p>
      <p className="select-all break-words text-xl">{value}</p>
      <button type="button" onClick={async () => { await navigator.clipboard.writeText(value); setCopied(true); }} className="ink mt-3 bg-tile px-4 py-1">
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export default function VaultGate({ children }: { children: React.ReactNode }) {
  const onLogin = usePathname() === "/login";
  const [step, setStep] = useState<"loading" | "setup" | "unlock" | "reset" | "save" | "open">("loading");
  const [vault, setVault] = useState<Vault>();
  const [user, setUser] = useState("");
  const [raw, setRaw] = useState("");
  const [recovery, setRecovery] = useState("");
  const [secret, setSecret] = useState("");
  const [again, setAgain] = useState("");
  const [keep, setKeep] = useState(false);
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
      const { data, error } = await db.from("vaults").select("salt, pass_box, recovery_box").maybeSingle();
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

  const creating = step === "setup" || step === "reset";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (creating && secret.length < 10) return setError("Use at least 10 characters.");
    if (creating && secret !== again) return setError("Those don’t match.");
    setBusy(true);
    try {
      if (creating) {
        const value = step === "setup" ? newRaw() : raw;
        const made = await wrap(value, secret);
        const table = createClient().from("vaults");
        const { error } = step === "setup" ? await table.insert(made.vault) : await table.update(made.vault).eq("user_id", user);
        if (error) return setError("Couldn’t save. Try again.");
        setRaw(value);
        setRecovery(made.recovery);
        setStep("save");
      } else {
        const result = await openVault(secret, vault!);
        setRaw(result.raw);
        if (result.recovered) { setSecret(""); setStep("reset"); }
        else {
          const key = await toKey(result.raw);
          if (keep) await remember({ user, key }).catch(() => {});
          await enter(key);
        }
      }
    } catch {
      setError("That didn’t work. Check it and try again.");
    } finally {
      setBusy(false);
    }
  };

  const finish = async () => {
    setBusy(true);
    try {
      const key = await toKey(raw);
      if (keep) await remember({ user, key }).catch(() => {});
      await enter(key);
    } catch {
      setError("Couldn’t open your journal. Try again.");
      setBusy(false);
    }
  };

  const keepBox = (
    <label className="flex items-center justify-center gap-2">
      <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} className="size-5" />
      Remember on this device
    </label>
  );

  if (step === "save") {
    return (
      <div data-locked className="my-auto space-y-4 text-center">
        <h1 className="text-3xl">Save these now</h1>
        <p>Keep both somewhere safe, like a password manager. <strong>If you lose both, your journal is gone for good.</strong> Nobody can recover it for you.</p>
        <Copy label="Your passphrase" value={secret} />
        <Copy label="Your recovery sentences (shown only once)" value={recovery} />
        {keepBox}
        {error && <p role="alert" className="text-left text-danger">{error}</p>}
        <button onClick={finish} disabled={busy} className={button}>I’ve saved them</button>
      </div>
    );
  }

  return (
    <form data-locked onSubmit={submit} className="my-auto space-y-4 text-center">
      <h1 className="text-3xl">{step === "setup" ? "Create your passphrase" : step === "reset" ? "Set a new passphrase" : "Unlock your journal"}</h1>
      <p>
        {creating
          ? "Your passphrase encrypts your data on this platform and protects your privacy. Choose one you can easily remember"
          : "Enter your passphrase or your recovery sentences."}
      </p>
      <input type={creating ? "text" : "password"} autoCapitalize="none" autoComplete="off" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder={creating ? "Create one (10+ characters)" : "Passphrase"} aria-label="Passphrase" className={field} />
      {creating && <input autoCapitalize="none" autoComplete="off" value={again} onChange={(e) => setAgain(e.target.value)} placeholder="Type it again" aria-label="Repeat passphrase" className={field} />}
      {step === "unlock" && keepBox}
      {error && <p role="alert" className="text-left text-danger">{error}</p>}
      <button disabled={busy} className={button}>{busy ? "Please wait…" : creating ? "Continue" : "Unlock"}</button>
    </form>
  );
}