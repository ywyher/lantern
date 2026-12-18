import { sql } from "drizzle-orm";
import type { Report, Viewer } from "@/types/community";
import db from "../index";
export async function listReports(me: Viewer) {
  const reports =
    me.role === "admin"
      ? (
          await db.execute<Report>(
            sql`select r.id,r.body,r.action,coalesce(p.body,c.body,l.body,w.body,m.body,s.body) content,coalesce(i.source,a.source) source from reports r
 left join posts p on p.id=r.target
 left join comments c on c.id=r.target and (c.win is null or exists(select from wins where id=c.win and shared))
 left join letters l on l.id=r.target and l.shared
 left join wins w on w.id=r.target and w.shared
 left join messages m on m.id=r.target
 left join space_messages s on s.id=r.target
 left join post_images i on p.id=i.post_id
 left join comment_attachments a on c.id=a.comment_id order by r.created desc`,
          )
        ).rows
      : [];
  return reports;
}
