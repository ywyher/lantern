import { sql } from "drizzle-orm";
import { allowed, match, publicProfile } from "@/lib/policy";
import * as s from "../schema";
import { type Action, notifyMember, requireValue } from "./shared";
export const blockMember: Action<"block"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { id } = input;
  requireValue(id !== uid);
  await tx.insert(s.blocks).values({ uid, other: id }).onConflictDoNothing();
  await tx.execute(
    sql`update conversations set closed=true where ${uid} in (sender,recipient) and ${id} in (sender,recipient)`,
  );
};
export const requestMatch: Action<"request"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { id } = input;
  requireValue(id !== uid);
  if (input.fromProfile) {
    const result = await tx.execute(
      sql`select uid from profiles where uid=${id} and data->>'messageRequests'='true' and ${allowed(uid, id)} for share`,
    );
    requireValue(result.rowCount);
  } else {
    const ps = await tx
      .select()
      .from(s.profiles)
      .where(
        sql`uid in (${id},${uid}) and data->>'matching'='true' and ${allowed(uid, id)}`,
      );
    requireValue(
      ps.length === 2 &&
        match(publicProfile(ps[0].data), publicProfile(ps[1].data)).score,
    );
  }
  const [room] = await tx
    .insert(s.conversations)
    .values({ sender: uid, recipient: id })
    .onConflictDoNothing()
    .returning();
  requireValue(room);
  await tx
    .insert(s.participants)
    .values([uid, id].map((uid) => ({ uid, room: room.id })));
  await notifyMember(
    tx,
    uid,
    id,
    input.fromProfile ? "Message request" : "Connection request",
    { room: room.id },
  );
};
