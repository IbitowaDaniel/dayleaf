import { seal } from "./crypto";
import { createClient } from "./supabase/client";

export async function encryptOld() {
  const db = createClient();
  for (const table of ["entries", "wins"]) {
    while (true) {
      const { data, error } = await db.from(table).select("*").neq("content", "").not("content", "like", "enc1:%").limit(200);
      if (error) throw error;
      if (!data.length) break;
      for (const row of data) {
        const update = db.from(table).update({ content: await seal(row.content) });
        const result = table === "wins"
          ? await update.eq("id", row.id)
          : await update.eq("entry_date", row.entry_date);
        if (result.error) throw result.error;
      }
    }
  }
}