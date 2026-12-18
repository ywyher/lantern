import { slug, spaces } from "../community";
import db from "./index";
import { spacesTable } from "./schema";

await db
  .insert(spacesTable)
  .values(spaces.map((title) => ({ title, slug: slug(title) })))
  .onConflictDoNothing();
await db.$client.end();
