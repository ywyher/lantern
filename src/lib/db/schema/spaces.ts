import { index, pgTable, text, unique } from "drizzle-orm/pg-core";

import { base, owner } from "./columns";
export const spacesTable = pgTable("spaces", {
  slug: text().primaryKey(),
  title: text().notNull(),
});
export const space = () => text().references(() => spacesTable.slug);
export const follows = pgTable(
  "space_follows",
  { uid: owner(), space: space().notNull() },
  (t) => [unique().on(t.uid, t.space)],
);
export const spaceMessages = pgTable(
  "space_messages",
  { ...base(), space: space().notNull() },
  (t) => [index().on(t.space, t.created)],
);
