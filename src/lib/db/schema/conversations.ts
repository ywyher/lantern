import { boolean, index, pgTable, text, unique } from "drizzle-orm/pg-core";

import { base, id, owner } from "./columns";
export const conversations = pgTable(
  "conversations",
  {
    id: id(),
    sender: owner(),
    recipient: owner(),
    accepted: boolean().default(false).notNull(),
    closed: boolean().default(false).notNull(),
  },
  (t) => [unique().on(t.sender, t.recipient)],
);
const room = () =>
  text()
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" });
export const participants = pgTable(
  "participants",
  { room: room(), uid: owner(), muted: boolean().default(false).notNull() },
  (t) => [unique().on(t.uid, t.room)],
);
export const friendships = pgTable("friendships", {
  room: room().primaryKey(),
  sender: owner(),
  accepted: boolean().default(false).notNull(),
});
export const blocks = pgTable(
  "blocks",
  { uid: owner(), other: owner() },
  (t) => [unique().on(t.uid, t.other)],
);
export const messages = pgTable(
  "messages",
  { ...base(), room: room() },
  (t) => [index().on(t.room, t.created)],
);
