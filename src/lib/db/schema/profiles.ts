import { jsonb, pgTable, text, unique } from "drizzle-orm/pg-core";
import type { Profile } from "../../community";

import { owner } from "./columns";
export const profiles = pgTable("profiles", {
  uid: owner().primaryKey(),
  data: jsonb().$type<Profile>().notNull(),
});
export const interests = pgTable(
  "interests",
  { uid: owner(), tag: text().notNull() },
  (t) => [unique().on(t.uid, t.tag)],
);
