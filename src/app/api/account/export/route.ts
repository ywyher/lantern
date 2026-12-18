import { sql } from "drizzle-orm";
import db from "@/lib/db";
import { member } from "@/lib/member";
export async function GET(req: Request) {
  const me = await member(req.headers);
  if (!me) return new Response(null, { status: 401 });
  const tables = [
    "posts",
    "comments",
    "letters",
    "wins",
    "messages",
    "space_messages",
    "reactions",
    "profiles",
    "profile_media",
    "space_follows",
    "reports",
    "notices",
    "blocks",
    "participants",
  ];
  const data: Record<string, unknown> = { name: me.name };
  for (const table of tables)
    data[table] = (
      await db.execute(
        sql`select ${table === "reports" ? sql`body,created` : sql`*`} from ${sql.identifier(table)} where uid=${me.id}`,
      )
    ).rows;
  data.images = (
    await db.execute(
      sql`select i.* from post_images i join posts p on p.id=i.post_id where p.uid=${me.id}`,
    )
  ).rows;
  data.attachments = (
    await db.execute(
      sql`select a.* from comment_attachments a join comments c on c.id=a.comment_id where c.uid=${me.id}`,
    )
  ).rows;
  data.connections = (
    await db.execute(
      sql`select c.*,f.accepted as friends from conversations c left join friendships f on c.id=f.room where ${me.id} in (c.sender,c.recipient)`,
    )
  ).rows;
  return Response.json(data, {
    headers: {
      "Content-Disposition": "attachment; filename=lantern.json",
      "Cache-Control": "no-store",
    },
  });
}
