"use server";

import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import {
  ensureAuthenticated,
  mutate,
  notifyMember,
  requireValue,
  type Transaction,
} from "@/lib/db/mutations";
import { conversations as listConversations } from "@/lib/db/queries/conversations";
import { conversations, friendships, messages } from "@/lib/db/schema";
import { publishLive } from "@/lib/live";
import { directMessageSchema, idSchema } from "@/lib/schemas";
import type { Room } from "@/types/community";

const muteSchema = z.object({ id: idSchema, muted: z.boolean() });

export async function getConversations() {
  const viewer = await ensureAuthenticated();
  return listConversations(viewer.id);
}

/** Locks an open conversation the member belongs to and neither side blocked. */
async function findRoom(tx: Transaction, uid: string, id: string) {
  const [room] = (
    await tx.execute<Room>(
      sql`select * from conversations where id=${id} and ${uid} in (sender,recipient) and not closed and allowed(${uid},sender) and allowed(${uid},recipient) for update`,
    )
  ).rows;
  requireValue(room);
  return {
    room,
    other: room.sender === uid ? room.recipient : room.sender,
    refresh: () =>
      publishLive(tx, { type: "messages", room: id }, [
        room.sender,
        room.recipient,
      ]),
  };
}

export async function sendMessage(input: z.input<typeof directMessageSchema>) {
  return mutate(
    { name: "sendMessage", schema: directMessageSchema, input },
    async ({ tx, viewer, data: { id, body } }) => {
      const uid = viewer.id;
      const { room, other, refresh } = await findRoom(tx, uid, id);
      requireValue(room.accepted);
      await tx.insert(messages).values({ uid, room: id, body });
      const listening = await tx.execute(
        sql`select from participants where room=${id} and uid=${other} and not muted`,
      );
      if (listening.rowCount)
        await notifyMember(tx, uid, other, "New message", { room: id });
      await refresh();
    },
  );
}

export async function acceptRequest(id: string) {
  return mutate(
    { name: "acceptRequest", schema: idSchema, input: id },
    async ({ tx, viewer, data }) => {
      const { room, other, refresh } = await findRoom(tx, viewer.id, data);
      requireValue(room.recipient === viewer.id && !room.accepted);
      await tx
        .update(conversations)
        .set({ accepted: true })
        .where(eq(conversations.id, data));
      await notifyMember(tx, viewer.id, other, "Connected", { room: data });
      await refresh();
    },
  );
}

/** Closes the conversation for both people, whether declining or leaving. */
export async function closeConversation(id: string) {
  return mutate(
    { name: "closeConversation", schema: idSchema, input: id },
    async ({ tx, viewer, data }) => {
      const { refresh } = await findRoom(tx, viewer.id, data);
      await tx
        .update(conversations)
        .set({ closed: true })
        .where(eq(conversations.id, data));
      await refresh();
    },
  );
}

export async function muteConversation(input: z.input<typeof muteSchema>) {
  return mutate(
    { name: "muteConversation", schema: muteSchema, input },
    async ({ tx, viewer, data: { id, muted } }) => {
      const { room } = await findRoom(tx, viewer.id, id);
      requireValue(room.accepted);
      await tx.execute(
        sql`update participants set muted=${muted} where room=${id} and uid=${viewer.id}`,
      );
    },
  );
}

/** The first member asks, and the other confirms with the same action. */
export async function addFriend(id: string) {
  return mutate(
    { name: "addFriend", schema: idSchema, input: id },
    async ({ tx, viewer, data }) => {
      const uid = viewer.id;
      const { room, other, refresh } = await findRoom(tx, uid, data);
      requireValue(room.accepted);
      const inRoom = eq(friendships.room, data);
      const [request] = await tx.select().from(friendships).where(inRoom);
      if (request) {
        requireValue(!request.accepted && request.sender === other);
        await tx.update(friendships).set({ accepted: true }).where(inRoom);
      } else await tx.insert(friendships).values({ sender: uid, room: data });
      await notifyMember(
        tx,
        uid,
        other,
        request ? "New friend" : "Friend request",
        { room: data },
      );
      await refresh();
    },
  );
}
