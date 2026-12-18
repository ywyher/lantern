import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { sql } from "drizzle-orm";
import db from "../db";
import { env } from "../env/server";
export function getS3Client() {
  if (!env.S3_ACCESS_KEY_ID || !env.S3_SECRET_ACCESS_KEY || !env.S3_ACCOUNT_ID)
    throw Error("R2 credentials missing");
  return new S3Client({
    region: "auto",
    endpoint: `https://${env.S3_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
  });
}
export async function object(
  Key: string,
  action: "read" | "write" | "delete",
  bytes?: Buffer,
) {
  const Bucket = env.S3_BUCKET_NAME;
  if (!/^[a-f0-9-]{36}$/.test(Key)) throw Error();
  if (!Bucket) {
    const path = `.lantern/${Key}`;
    await mkdir(".lantern", { recursive: true, mode: 0o700 });
    if (action === "read") return readFile(path);
    if (bytes) await writeFile(path, bytes, { mode: 0o600 });
    else await rm(path, { force: true });
    return;
  }
  const client = getS3Client();
  if (action === "read")
    return (
      await client.send(new GetObjectCommand({ Key, Bucket }))
    ).Body?.transformToByteArray();
  if (bytes)
    await client.send(
      new PutObjectCommand({
        Key,
        Bucket,
        Body: bytes,
        ContentType: "image/webp",
      }),
    );
  else await client.send(new DeleteObjectCommand({ Key, Bucket }));
}
export async function collect() {
  await db.execute(
    sql`delete from uploads where created<now()-interval '1 hour'`,
  );
  for (const { key } of (
    await db.execute<{ key: string }>(sql`select key from garbage`)
  ).rows) {
    await object(key, "delete");
    await db.execute(sql`delete from garbage where key=${key}`);
  }
}
