import { eq, sql } from "drizzle-orm";
import * as s from "../schema";
import { type Action, findEntry, requireValue, tables } from "./shared";
export const reviewReport: Action<"moderate" | "suspend" | "dismiss"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { id, op } = input;
  requireValue(me.role === "admin");
  const [r] = await tx
    .update(s.reports)
    .set({ action: op, reviewer: uid })
    .where(sql`id=${id} and action is null`)
    .returning();
  requireValue(r);
  if (op === "moderate")
    for (const table of Object.values(tables))
      await tx.execute(
        sql`delete from ${sql.identifier(table)} where id=${r.target}`,
      );
  if (op === "suspend") {
    requireValue(r.author !== uid);
    await tx
      .update(s.user)
      .set({ banned: true })
      .where(eq(s.user.id, r.author));
    await tx.delete(s.session).where(eq(s.session.userId, r.author));
  }
};
export const reportEntry: Action<"report"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { id, body } = input;
  const item = await findEntry(tx, uid, id);
  requireValue(item?.uid);
  requireValue(body);
  await tx
    .insert(s.reports)
    .values({ uid, body, target: id, author: item.uid });
};
