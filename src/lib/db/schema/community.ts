import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import type { Profile } from "../../community";
import { user } from "./auth";

const id = () => text().primaryKey().default(sql`gen_random_uuid()::text`);
const owner = () =>
  text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });
const time = () => timestamp({ withTimezone: true }).defaultNow().notNull();
export const profiles = pgTable("profiles", {
  uid: owner().primaryKey(),
  data: jsonb().$type<Profile>().notNull(),
});
export const interests = pgTable(
  "interests",
  { uid: owner(), tag: text().notNull() },
  (t) => [unique().on(t.uid, t.tag)],
);
export const spacesTable = pgTable("spaces", {
  slug: text().primaryKey(),
  title: text().notNull(),
});
const space = () => text().references(() => spacesTable.slug);
export const follows = pgTable(
  "space_follows",
  { uid: owner(), space: space().notNull() },
  (t) => [unique().on(t.uid, t.space)],
);
const base = () => ({
  id: id(),
  uid: owner(),
  body: text().notNull(),
  created: time(),
});
export const posts = pgTable("posts", { ...base(), space: space() }, (t) => [
  index().on(t.space, t.created),
]);
export const wins = pgTable("wins", {
  ...base(),
  shared: boolean().default(false).notNull(),
  day: date(),
  note: text(),
});
export const letters = pgTable("letters", {
  ...base(),
  shared: boolean().default(false).notNull(),
  anon: boolean().default(true).notNull(),
});
export const comments = pgTable(
  "comments",
  {
    ...base(),
    post: text().references(() => posts.id, { onDelete: "cascade" }),
    win: text().references(() => wins.id, { onDelete: "cascade" }),
    parent: text().references((): AnyPgColumn => comments.id, {
      onDelete: "cascade",
    }),
  },
  (t) => [index().on(t.post, t.parent), index().on(t.win)],
);
const media = () => ({
  source: text().notNull(),
  width: integer().notNull(),
  height: integer().notNull(),
  alt_text: text(),
});
export const postImages = pgTable("post_images", {
  post_id: text()
    .primaryKey()
    .references(() => posts.id, { onDelete: "cascade" }),
  ...media(),
});
export const attachmentType = pgEnum("attachment_type", ["image", "gif"]);
export const attachments = pgTable("comment_attachments", {
  comment_id: text()
    .primaryKey()
    .references(() => comments.id, { onDelete: "cascade" }),
  type: attachmentType().notNull(),
  ...media(),
});
export const uploads = pgTable("uploads", {
  key: text().primaryKey(),
  uid: owner(),
  width: integer().notNull(),
  height: integer().notNull(),
  created: time(),
});
export const garbage = pgTable("garbage", { key: text().primaryKey() });
export const reaction = pgEnum("support", ["❤️", "🤗"]);
export const reactions = pgTable(
  "reactions",
  { uid: owner(), target: text().notNull(), kind: reaction().notNull() },
  (t) => [unique().on(t.target, t.uid)],
);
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
export const spaceMessages = pgTable(
  "space_messages",
  { ...base(), space: space().notNull() },
  (t) => [index().on(t.space, t.created)],
);
export const reports = pgTable("reports", {
  ...base(),
  target: text().notNull(),
  author: owner(),
  action: text(),
  reviewer: text().references(() => user.id, { onDelete: "set null" }),
});
export const notices = pgTable(
  "notices",
  {
    id: id(),
    uid: owner(),
    kind: text().notNull(),
    seen: boolean().default(false).notNull(),
    created: time(),
  },
  (t) => [index().on(t.uid, t.created)],
);
