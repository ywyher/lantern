"use server";

import { sql } from "drizzle-orm";
import { z } from "zod";
import { collect } from "@/lib/actions/file";
import {
  ensureAuthenticated,
  entryTables,
  findEntry,
  mutate,
  notifyMember,
  requireValue,
  type Transaction,
} from "@/lib/db/mutations";
import { entries } from "@/lib/db/queries/entries";
import { reactions } from "@/lib/db/schema";
import { type EntryFilter, entryFilter } from "@/lib/entries";
import { publishLive } from "@/lib/live";
import { bodySchema, idSchema } from "@/lib/schemas";
import type { Entry } from "@/types/community";

const reactSchema = z.object({ id: idSchema, body: z.enum(["❤️", "🤗"]) });
const editSchema = z.object({ id: idSchema, body: bodySchema });
const shareSchema = z.object({ id: idSchema, shared: z.boolean() });

export async function getEntries(filter: EntryFilter) {
  const viewer = await ensureAuthenticated();
  return entries(viewer.id, entryFilter.parse(filter));
}

async function findOwnEntry(tx: Transaction, uid: string, id: string) {
  const entry = await findEntry(tx, uid, id);
  requireValue(entry.uid === uid);
  return { entry, table: sql.identifier(entryTables[entry.kind]) };
}

/** Chat and direct messages also refresh for everyone reading them. */
async function publishEntry(tx: Transaction, entry: Entry) {
  if (!entry.space) return;
  if (entry.kind === "chat")
    await publishLive(tx, { type: "chat", space: entry.space });
  if (entry.kind === "dm") {
    // visible_content stores the conversation ID in the space column.
    const { rows } = await tx.execute<{ uid: string }>(
      sql`select uid from participants where room=${entry.space}`,
    );
    await publishLive(
      tx,
      { type: "messages", room: entry.space },
      rows.map((row) => row.uid),
    );
  }
}

export async function reactToEntry(input: z.input<typeof reactSchema>) {
  return mutate(
    { name: "reactToEntry", schema: reactSchema, input },
    async ({ tx, viewer, data: { id, body } }) => {
      const uid = viewer.id;
      const entry = await findEntry(tx, uid, id);
      requireValue(
        entry.uid && entry.shared && !["dm", "chat"].includes(entry.kind),
      );
      await tx.execute(
        sql`delete from notices where actor=${uid} and target=${id} and kind='New reaction'`,
      );
      // Choosing the same reaction again removes it.
      const removed = await tx.execute(
        sql`delete from reactions where uid=${uid} and target=${id} and kind=${body}`,
      );
      if (removed.rowCount) return;
      await tx
        .insert(reactions)
        .values({ uid, target: id, kind: body })
        .onConflictDoUpdate({
          target: [reactions.uid, reactions.target],
          set: { kind: body },
        });
      await notifyMember(tx, uid, entry.uid, "New reaction", { target: id });
    },
  );
}

export async function editEntry(input: z.input<typeof editSchema>) {
  return mutate(
    { name: "editEntry", schema: editSchema, input },
    async ({ tx, viewer, data: { id, body } }) => {
      const { entry, table } = await findOwnEntry(tx, viewer.id, id);
      requireValue(entry.kind !== "win" || body.length <= 300);
      await tx.execute(sql`update ${table} set body=${body} where id=${id}`);
    },
  );
}

export async function shareEntry(input: z.input<typeof shareSchema>) {
  return mutate(
    { name: "shareEntry", schema: shareSchema, input },
    async ({ tx, viewer, data: { id, shared } }) => {
      const { entry, table } = await findOwnEntry(tx, viewer.id, id);
      requireValue(entry.kind === "letter" || entry.kind === "win");
      await tx.execute(
        sql`update ${table} set shared=${shared} where id=${id}`,
      );
    },
  );
}

export async function deleteEntry(id: string) {
  const result = await mutate(
    { name: "deleteEntry", schema: idSchema, input: id },
    async ({ tx, viewer, data }) => {
      const { entry, table } = await findOwnEntry(tx, viewer.id, data);
      await tx.execute(sql`delete from ${table} where id=${data}`);
      await publishEntry(tx, entry);
    },
  );
  if (!result.error) await collect();
  return result;
}
