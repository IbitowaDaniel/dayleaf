import { createClient } from "./supabase/client";

export const unsaved = new Map<string, string>();
let queue: Promise<unknown> = Promise.resolve();

export async function loadEntry(date: string) {
  await queue;
  const draft = unsaved.get(date);
  if (draft !== undefined) return draft;

  const { data, error } = await createClient()
    .from("entries").select("content").eq("entry_date", date).maybeSingle();
  if (error) throw error;
  return data?.content ?? "";
}

async function write(date: string) {
  const content = unsaved.get(date);
  if (content === undefined) return true;

  const { error } = await createClient().from("entries").upsert(
    { entry_date: date, content, updated_at: new Date().toISOString() },
    { onConflict: "user_id,entry_date" }
  );
  if (error) return false;
  if (unsaved.get(date) === content) unsaved.delete(date);
  return true;
}

export function saveEntry(date: string) {
  const run = queue.then(() => write(date)).catch(() => false);
  queue = run;
  return run;
}