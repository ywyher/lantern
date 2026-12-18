import { integer, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

import { owner, time } from "./columns";
import { comments, posts } from "./entries";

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
