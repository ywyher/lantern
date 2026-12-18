import { sql } from "drizzle-orm";
import sharp from "sharp";
import { collect, object } from "@/lib/actions/file";
import db from "@/lib/db";
import { uploads } from "@/lib/db/schema";
import { limit, member } from "@/lib/member";
import { visible } from "@/lib/policy";
export async function POST(req: Request) {
  const u = await member(req.headers);
  if (!u) return new Response(null, { status: 401 });
  try {
    limit(req, u.id, "upload");
    const size = Number(req.headers.get("content-length"));
    if (!size || size > 5242880) throw Error();
    const file = sharp(Buffer.from(await req.arrayBuffer()), {
      limitInputPixels: 25000000,
      failOn: "error",
    });
    const meta = await file.metadata();
    if (
      !["jpeg", "png", "webp"].includes(meta.format) ||
      `image/${meta.format}` !== req.headers.get("content-type") ||
      (meta.pages || 1) > 1
    )
      throw Error();
    const {
      data,
      info: { width, height },
    } = await file
      .rotate()
      .resize(2400, 2400, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer({ resolveWithObject: true });
    const name = crypto.randomUUID();
    await collect();
    await db.insert(uploads).values({ uid: u.id, key: name, width, height });
    await object(name, "write", data);
    return Response.json({ name, error: null, message: null });
  } catch {
    return new Response(null, { status: 400 });
  }
}
export async function GET(req: Request) {
  const u = await member(req.headers),
    key = new URL(req.url).searchParams.get("key");
  if (
    u &&
    key &&
    !key.includes(":") &&
    (
      await db.execute(
        sql`select from ${visible(u.id)} c join (select source,post_id id from post_images union all select source,comment_id from comment_attachments where type='image') a on a.id=c.id where source=${key} union all select from profile_media where source=${key} and allowed(${u.id},uid)`,
      )
    ).rowCount
  ) {
    const bytes = await object(key, "read");
    if (bytes)
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-store",
        },
      });
  }
  return new Response(null, { status: 404 });
}
