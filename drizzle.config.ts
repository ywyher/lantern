import * as dotenv from "dotenv";
import type { Config } from "drizzle-kit";
import { defineConfig } from "drizzle-kit";
import { databaseUrl } from "./src/lib/db/url";

dotenv.config({ path: [".env.local", ".env"] });
export default defineConfig({
  out: "./drizzle",
  schema: "./src/lib/db/schema/index.ts",
  dialect: "postgresql",
  dbCredentials: {
    // biome-ignore lint/style/noNonNullAssertion: temporary
    url: databaseUrl(process.env.DATABASE_URL!),
  },
  migrations: {
    table: "__drizzle_migrations",
    schema: "public",
  },
  verbose: true,
  strict: true,
}) satisfies Config;
