"use server";

import { sql } from "drizzle-orm";
import { z } from "zod";
import {
  ensureAuthenticated,
  mutate,
  notifyMember,
  requireValue,
  type Transaction,
} from "@/lib/db/mutations";
import { directory } from "@/lib/db/queries/directory";
import { blocks, conversations, participants, profiles } from "@/lib/db/schema";
import { publishLive } from "@/lib/live";
import { allowed, match, publicProfile } from "@/lib/policy";
import { idSchema } from "@/lib/schemas";

const requestSchema = z.object({
  id: idSchema,
  fromProfile: z.boolean().default(false),
});

export async function getDirectory() {
  const viewer = await ensureAuthenticated();
  return directory(viewer.id);
}

export async function blockMember(id: string) {
  return mutate(
    { name: "blockMember", schema: idSchema, input: id },
    async ({ tx, viewer, data: other }) => {
      const uid = viewer.id;
      requireValue(other !== uid);
      await tx.insert(blocks).values({ uid, other }).onConflictDoNothing();
      const { rows } = await tx.execute<{ id: string }>(
        sql`update conversations set closed=true where ${uid} in (sender,recipient) and ${other} in (sender,recipient) returning id`,
      );
      for (const room of rows)
        await publishLive(tx, { type: "messages", room: room.id }, [
          uid,
          other,
        ]);
    },
  );
}

async function acceptsProfileRequests(
  tx: Transaction,
  uid: string,
  other: string,
) {
  const result = await tx.execute(
    sql`select uid from profiles where uid=${other} and data->>'messageRequests'='true' and ${allowed(uid, other)} for share`,
  );
  return !!result.rowCount;
}

async function isMatch(tx: Transaction, uid: string, other: string) {
  const pair = await tx
    .select()
    .from(profiles)
    .where(
      sql`uid in (${other},${uid}) and data->>'matching'='true' and ${allowed(uid, other)}`,
    );
  return (
    pair.length === 2 &&
    match(publicProfile(pair[0].data), publicProfile(pair[1].data)).score > 0
  );
}

export async function requestConversation(
  input: z.input<typeof requestSchema>,
) {
  return mutate(
    { name: "requestConversation", schema: requestSchema, input, max: 5 },
    async ({ tx, viewer, data: { id: other, fromProfile } }) => {
      const uid = viewer.id;
      requireValue(other !== uid);
      requireValue(
        fromProfile
          ? await acceptsProfileRequests(tx, uid, other)
          : await isMatch(tx, uid, other),
      );
      const [room] = await tx
        .insert(conversations)
        .values({ sender: uid, recipient: other })
        .onConflictDoNothing()
        .returning({ id: conversations.id });
      requireValue(room);
      await tx.insert(participants).values([
        { uid, room: room.id },
        { uid: other, room: room.id },
      ]);
      await notifyMember(
        tx,
        uid,
        other,
        fromProfile ? "Message request" : "Connection request",
        { room: room.id },
      );
      await publishLive(tx, { type: "messages", room: room.id }, [uid, other]);
    },
  );
}
