import {
  type AnyPgColumn,
  boolean,
  date,
  index,
  pgEnum,
  pgTable,
  text,
  unique,
} from "drizzle-orm/pg-core";

import { base, owner } from "./columns";
import { space } from "./spaces";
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
export const reaction = pgEnum("support", ["❤️", "🤗"]);
export const reactions = pgTable(
  "reactions",
  { uid: owner(), target: text().notNull(), kind: reaction().notNull() },
  (t) => [unique().on(t.target, t.uid)],
);
