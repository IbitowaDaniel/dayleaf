
export type Vault = { salt: string; pass_box: string };

let key: CryptoKey | null = null;
export const useKey = (k: CryptoKey) => { key = k; };

const enc = new TextEncoder();
const b64 = (d: ArrayBuffer | Uint8Array) => btoa(Array.from(new Uint8Array(d), (n) => String.fromCharCode(n)).join(""));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));

async function lock(k: CryptoKey, text: string) {
  const iv = random(12);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, enc.encode(text));
  return `${b64(iv)}.${b64(data)}`;
}

async function unlock(k: CryptoKey, box: string) {
  const [iv, data] = box.split(".").map(unb64);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, k, data));
}

export async function seal(text: string) {
  if (!key) throw new Error("Locked");
  return text ? `enc1:${await lock(key, text)}` : "";
}

export async function unseal(text: string) {
  if (!text.startsWith("enc1:")) return text; // written before encryption
  if (!key) throw new Error("Locked");
  return unlock(key, text.slice(5));
}

async function derive(secret: string, salt: string) {
  const base = await crypto.subtle.importKey("raw", enc.encode(secret), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: unb64(salt), iterations: 600_000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
}

export const toKey = (raw: string) =>
  crypto.subtle.importKey("raw", unb64(raw), "AES-GCM", false, ["encrypt", "decrypt"]);

export async function wrap(raw: string, passphrase: string): Promise<Vault> {
  const salt = b64(random(16));
  return { salt, pass_box: await lock(await derive(passphrase, salt), raw) };
}

export const newRaw = () => b64(random(32));

export const openVault = async (passphrase: string, vault: Vault) =>
  unlock(await derive(passphrase, vault.salt), vault.pass_box);