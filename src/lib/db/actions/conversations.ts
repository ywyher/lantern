import { eq, sql } from "drizzle-orm";
import type { Room } from "@/types/community";
import * as s from "../schema";
import { type Action, notifyMember, requireValue } from "./shared";
export const updateConversation: Action<
  "dm" | "mute" | "friend" | "leave" | "accept" | "decline"
> = async ({ tx, viewer: me, input }) => {
  const uid = me.id;
  const { id, op } = input;
  const rows = async <T extends Record<string, unknown>>(
    q: ReturnType<typeof sql>,
  ) => (await tx.execute<T>(q)).rows;
  const [room] = await rows<Room>(
    sql`select * from conversations where id=${id} and ${uid} in (sender,recipient) and not closed and allowed(${uid},sender) and allowed(${uid},recipient) for update`,
  );
  requireValue(room);
  const other = room.sender === uid ? room.recipient : room.sender;
  if (op === "leave" || op === "decline") {
    await tx
      .update(s.conversations)
      .set({ closed: true })
      .where(eq(s.conversations.id, id));
    return;
  }
  if (op === "accept") {
    requireValue(room.recipient === uid && !room.accepted);
    await tx
      .update(s.conversations)
      .set({ accepted: true })
      .where(eq(s.conversations.id, id));
    await notifyMember(tx, uid, other, "Connected", { room: id });
    return;
  }
  requireValue(room.accepted);
  if (op === "mute")
    await tx.execute(
      sql`update participants set muted=${input.muted} where room=${id} and uid=${uid}`,
    );
  if (op === "friend") {
    const [f] = await tx
      .select()
      .from(s.friendships)
      .where(eq(s.friendships.room, id));
    if (f) {
      requireValue(!f.accepted && f.sender === other);
      await tx
        .update(s.friendships)
        .set({ accepted: true })
        .where(eq(s.friendships.room, id));
    } else await tx.insert(s.friendships).values({ sender: uid, room: id });
    await notifyMember(tx, uid, other, f ? "New friend" : "Friend request", {
      room: id,
    });
  }
  if (op === "dm") {
    const { body } = input;
    await tx.insert(s.messages).values({ uid, room: id, body });
    if (
      (
        await rows(
          sql`select from participants where room=${id} and uid=${other} and not muted`,
        )
      ).length
    )
      await notifyMember(tx, uid, other, "New message", { room: id });
  }
};
