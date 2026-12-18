import { boolean, index, pgTable, text } from "drizzle-orm/pg-core";
import { user } from "./auth";

import { base, id, owner, time } from "./columns";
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
    actor: text().references(() => user.id, { onDelete: "cascade" }),
    target: text(),
    room: text(),
    kind: text().notNull(),
    seen: boolean().default(false).notNull(),
    created: time(),
  },
  (t) => [index().on(t.uid, t.created)],
);
