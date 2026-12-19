import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "@/lib/env/server";
import * as schema from "./schema";
import { databaseUrl } from "./url";

const db = drizzle(databaseUrl(env.DATABASE_URL), { schema });
export default db;
