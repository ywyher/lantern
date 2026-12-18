import { eq, sql } from "drizzle-orm";
import * as s from "../schema";
import { type Action, findEntry, notifyMember, requireValue } from "./shared";
export const publish: Action<"post" | "comment"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { op, key, body } = input;
  const { gif } = input;
  requireValue((body || key || gif) && !(key && gif));
  let target = "";
  if (op === "post") {
    target = (
      await tx
        .insert(s.posts)
        .values({ uid, body, space: input.space })
        .returning()
    )[0].id;
  } else {
    const { id, parent } = input;
    const root = await findEntry(tx, uid, id);
    requireValue(
      root && (root.kind === "post" || (root.kind === "win" && root.shared)),
    );
    const p = parent ? await findEntry(tx, uid, parent) : undefined;
    if (parent) requireValue(p?.kind === "comment" && p.root === id);
    target = (
      await tx
        .insert(s.comments)
        .values({ uid, body, parent: p?.parent || parent, [root.kind]: id })
        .returning()
    )[0].id;
    if (root.uid)
      await notifyMember(tx, uid, root.uid, "New comment", { target });
    if (p?.uid && p.uid !== root.uid)
      await notifyMember(tx, uid, p.uid, "New reply", { target });
  }
  if (key) {
    const [upload] = await tx
      .select()
      .from(s.uploads)
      .where(sql`key=${key} and uid=${uid}`)
      .for("update");
    requireValue(upload);
    const media = {
      source: key,
      width: upload.width,
      height: upload.height,
      alt_text: input.alt,
    };
    if (op === "post")
      await tx.insert(s.postImages).values({ ...media, post_id: target });
    else
      await tx
        .insert(s.attachments)
        .values({ ...media, comment_id: target, type: "image" });
    await tx.delete(s.uploads).where(eq(s.uploads.key, key));
  }
  if (gif) {
    const media = {
      source: gif.url,
      width: gif.width,
      height: gif.height,
      alt_text: input.alt,
    };
    if (op === "post")
      await tx.insert(s.postImages).values({ ...media, post_id: target });
    else
      await tx
        .insert(s.attachments)
        .values({ ...media, comment_id: target, type: "gif" });
  }
};
