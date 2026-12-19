import { expect, test } from "bun:test";
import { databaseUrl, directDatabaseUrl } from "../src/lib/db/url";

const neon = "postgresql://me:p%40ss@ep-cool-1-pooler.eu.aws.neon.tech/app";

test("deprecated SSL modes become verify-full and keep the rest", () => {
  for (const mode of ["prefer", "require", "verify-ca"])
    expect(databaseUrl(`${neon}?sslmode=${mode}&channel_binding=require`)).toBe(
      `${neon}?sslmode=verify-full&channel_binding=require`,
    );
});
test("other connection strings stay unchanged", () => {
  for (const url of [
    "postgresql://postgres:postgres@127.0.0.1:5433/lantern",
    `${neon}?sslmode=disable`,
    `${neon}?uselibpqcompat=true&sslmode=require`,
  ])
    expect(databaseUrl(url)).toBe(url);
});
test("live updates skip Neon's connection pooler only", () => {
  expect(directDatabaseUrl(`${neon}?sslmode=require`)).toBe(
    "postgresql://me:p%40ss@ep-cool-1.eu.aws.neon.tech/app?sslmode=verify-full",
  );
  const other = "postgresql://me@db-pooler.example.com/app";
  expect(directDatabaseUrl(other)).toBe(other);
});
