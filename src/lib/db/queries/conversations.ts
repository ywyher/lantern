import { sql } from "drizzle-orm";
import type { Room } from "@/types/community";
import db from "../index";
export async function conversations(v: string) {
  const rooms = (
    await db.execute<Room>(
      sql`select c.*,p.muted,f.sender friend,f.accepted friends from conversations c join participants p on p.room=c.id left join friendships f on f.room=c.id where p.uid=${v} and not closed and allowed(${v},c.sender) and allowed(${v},c.recipient)`,
    )
  ).rows;
  return rooms;
}
