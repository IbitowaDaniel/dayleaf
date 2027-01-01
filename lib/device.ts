type Saved = { user: string; key: CryptoKey };

function run<T>(action: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("dayleaf", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("keys");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("keys", "readwrite");
      const request = action(tx.objectStore("keys"));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
    };
  });
}

export const remember = (value: Saved) => run((s) => s.put(value, "me"));
export const recall = () => run<Saved | undefined>((s) => s.get("me"));
export const forget = () => run((s) => s.delete("me"));