import { db } from "@/db";
import { settings } from "@/db/schema";

export async function getSettings() {
  const rows = await db.select().from(settings).limit(1);
  return rows[0] || null;
}
