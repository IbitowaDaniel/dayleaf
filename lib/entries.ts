import { createClient } from "./supabase/client";
import { seal, unseal } from "./crypto";

export const unsaved = new Map<string, string>();
let queue: Promise<unknown> = Promise.resolve();

export async function loadEntry(date: string) {
  await queue;
  const draft = unsaved.get(date);
  if (draft !== undefined) return draft;

  const { data, error } = await createClient()
    .from("entries").select("content").eq("entry_date", date).maybeSingle();
  if (error) throw error;
  return data ? unseal(data.content) : "";
}

async function write(date: string) {
  const content = unsaved.get(date);
  if (content === undefined) return true;

  const { error } = await createClient().from("entries").upsert(
    { entry_date: date, content: await seal(content), updated_at: new Date().toISOString() },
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

export async function loadMonth(month: string, lastDay: number) {
  await queue;
  const { data, error } = await createClient()
    .from("entries")
    .select("entry_date, content")
    .gte("entry_date", `${month}-01`)
    .lte("entry_date", `${month}-${lastDay}`)
    .neq("content", "")
    .order("entry_date", { ascending: false });
  if (error) throw error;
  return data as { entry_date: string; content: string }[];
}