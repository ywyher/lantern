import { sql } from "drizzle-orm";
import type { Profile } from "@/lib/community";
import { env } from "@/lib/env/server";
import type { Notice, Viewer } from "@/types/community";
import db from "../index";
export async function account(me: Viewer) {
  const v = me.id;
  const [row] = (
    await db.execute<{ data: Profile | null; spaces: string[] }>(
      sql`select (select data from profiles where uid=${v}) as data,array(select space from space_follows where uid=${v}) as spaces`,
    )
  ).rows;
  const notifications = (
    await db.execute<Notice>(
      sql`select id,kind,seen from notices where uid=${v} order by created desc limit 50`,
    )
  ).rows;
  return {
    me,
    profile: row.data,
    spaces: row.spaces,
    notifications,
    klipy: !!env.KLIPY_API_KEY,
  };
}
