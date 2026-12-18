import { sql } from "drizzle-orm";
import type { Profile } from "@/lib/community";
import { env } from "@/lib/env/server";
import { visible } from "@/lib/policy";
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
      sql`with content as (select * from ${visible(v)})
 select n.id,n.kind,n.seen,n.created,u.name,n.room,
 left(c.body,120) preview,c.kind as "entryKind",c.id target,coalesce(root.kind,c.kind) as section,
 coalesce(root.id,c.id) as thread,r.kind reaction
 from notices n
 left join "user" u on u.id=n.actor
 left join content c on c.id=n.target
 left join content root on root.id=c.root
 left join reactions r on n.kind='New reaction' and r.uid=n.actor and r.target=n.target
 left join conversations m on m.id=n.room and ${v} in (m.sender,m.recipient) and not m.closed
 where n.uid=${v} and (n.actor is null or allowed(${v},n.actor))
 and (n.target is null or (c.id is not null and coalesce(root.shared,c.shared)))
 and (n.room is null or m.id is not null)
 and (n.kind<>'New reaction' or n.target is null or r.kind is not null)
 order by n.created desc limit 50`,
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
