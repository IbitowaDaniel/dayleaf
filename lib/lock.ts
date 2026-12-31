const KEY = "dayleaf-pin";

async function hash(pin: string) {
  const data = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${KEY}:${pin}`));
  return Array.from(new Uint8Array(data), (n) => n.toString(16).padStart(2, "0")).join("");
}

export const hasPin = () => !!localStorage.getItem(KEY);
export const setPin = async (pin: string) => localStorage.setItem(KEY, await hash(pin));
export const checkPin = async (pin: string) => localStorage.getItem(KEY) === (await hash(pin));
export const clearPin = () => localStorage.removeItem(KEY);