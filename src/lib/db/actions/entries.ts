import { sql } from "drizzle-orm";
import * as s from "../schema";
import {
  type Action,
  findEntry,
  notifyMember,
  requireValue,
  tables,
} from "./shared";
export const react: Action<"react"> = async ({ tx, viewer: me, input }) => {
  const uid = me.id;
  const { body, id } = input;
  const item = await findEntry(tx, uid, id);
  requireValue(item?.uid);
  requireValue(
    item.shared &&
      !["dm", "chat"].includes(item.kind) &&
      (body === "❤️" || body === "🤗"),
  );
  await tx.execute(
    sql`delete from notices where actor=${uid} and target=${id} and kind='New reaction'`,
  );
  const deleted = await tx.execute(
    sql`delete from reactions where uid=${uid} and target=${id} and kind=${body}`,
  );
  if (!deleted.rowCount) {
    await tx
      .insert(s.reactions)
      .values({ uid, target: id, kind: body })
      .onConflictDoUpdate({
        target: [s.reactions.uid, s.reactions.target],
        set: { kind: body },
      });
    await notifyMember(tx, uid, item.uid, "New reaction", { target: id });
  }
};
export const changeEntry: Action<"edit" | "remove" | "share"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { op, id } = input;
  const item = await findEntry(tx, uid, id);
  requireValue(item?.uid);
  const table = sql.identifier(tables[item.kind]);
  requireValue(item.uid === uid);
  if (op === "edit") {
    requireValue(item.kind !== "win" || input.body.length <= 300);
    await tx.execute(
      sql`update ${table} set body=${input.body} where id=${id}`,
    );
  }
  if (op === "remove")
    await tx.execute(sql`delete from ${table} where id=${id}`);
  if (op === "share") {
    requireValue(item.kind === "letter" || item.kind === "win");
    await tx.execute(
      sql`update ${table} set shared=${input.shared} where id=${id}`,
    );
  }
};
