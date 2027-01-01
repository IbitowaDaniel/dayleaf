export type Vault = { salt: string; pass_box: string; recovery_box: string };

let key: CryptoKey | null = null;
export const useKey = (k: CryptoKey) => { key = k; };

const enc = new TextEncoder();
const b64 = (d: ArrayBuffer | Uint8Array) => btoa(Array.from(new Uint8Array(d), (n) => String.fromCharCode(n)).join(""));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const random = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const tidy = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, " ").trim();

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

const list = (s: string) => s.split(" ");
const adj = list("brave tiny quiet golden sleepy happy clever rusty gentle noisy purple silver lucky shy bold fuzzy icy warm dusty merry wild calm proud swift lazy bright odd round soft tall green fancy");
const animal = list("goat parrot turtle lion rabbit camel otter panda donkey eagle frog whale zebra monkey hen fox bear crab owl horse sheep snail tiger duck mouse deer bat cat dog seal ant yak");
const verb = list("painted carried washed found kicked hid sold borrowed cooked counted dropped folded guarded chased mended traded opened pushed buried lifted shook tasted wrapped drew rolled threw packed cleaned named saved kept built");
const thing = list("drum spoon lantern basket kettle pillow ladder mirror bucket ribbon hammer pencil button bottle blanket candle wheel feather coin shoe flute clock hat key box cup rope map brush bell fan plate");
const place = list("river market bridge garden tower harbour forest valley school bakery desert island hill well church library station farm beach cave road lake field gate palace museum village stadium meadow canal dock park");

function sentences() {
  const pick = (words: string[]) => words[random(1)[0] % 32];
  const one = () => `The ${pick(adj)} ${pick(animal)} ${pick(verb)} a ${pick(adj)} ${pick(thing)} by the ${pick(adj)} ${pick(place)}.`;
  return `${one()} ${one()}`;
}

export async function wrap(raw: string, passphrase: string) {
  const salt = b64(random(16));
  const recovery = sentences();
  const vault: Vault = {
    salt,
    pass_box: await lock(await derive(passphrase, salt), raw),
    recovery_box: await lock(await derive(tidy(recovery), salt), raw),
  };
  return { vault, recovery };
}

export const newRaw = () => b64(random(32));

export async function openVault(secret: string, vault: Vault) {
  try {
    return { raw: await unlock(await derive(secret, vault.salt), vault.pass_box), recovered: false };
  } catch {
    return { raw: await unlock(await derive(tidy(secret), vault.salt), vault.recovery_box), recovered: true };
  }
}