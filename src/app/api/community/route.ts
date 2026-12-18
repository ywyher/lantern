import { sql } from "drizzle-orm";
import { command } from "@/lib/community";
import db from "@/lib/db";
import { mutate } from "@/lib/db/mutations";
import { state } from "@/lib/db/queries";
import { limit, member } from "@/lib/member";
export async function GET(req: Request) {
  const me = await member(req.headers);
  if (!me) return new Response(null, { status: 401 });
  const q = new URL(req.url).searchParams;
  if (q.has("export")) {
    const tables = [
      "posts",
      "comments",
      "letters",
      "wins",
      "messages",
      "space_messages",
      "reactions",
      "profiles",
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
  return Response.json(
    await state(
      me,
      q.get("space") || "",
      Math.max(30, Math.floor(Number(q.get("count")) || 30)),
    ),
    { headers: { "Cache-Control": "private,no-store" } },
  );
}
export async function POST(req: Request) {
  const me = await member(req.headers);
  if (!me) return new Response(null, { status: 401 });
  try {
    const input = command.parse(await req.json());
    limit(req, me.id, input.op, input.op === "request" ? 5 : 30);
    await mutate(me, input);
    return Response.json({ ok: true });
  } catch (error) {
    if (process.env.NODE_ENV === "development")
      console.warn(
        "Action rejected",
        error instanceof Error ? error.name : "Invalid input",
      );
    return new Response(null, { status: 400 });
  }
}
