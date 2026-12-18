import { sql } from "drizzle-orm";
import { text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const id = () =>
  text().primaryKey().default(sql`gen_random_uuid()::text`);
export const owner = () =>
  text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" });
export const time = () =>
  timestamp({ withTimezone: true }).defaultNow().notNull();
export const base = () => ({
  id: id(),
  uid: owner(),
  body: text().notNull(),
  created: time(),
});
