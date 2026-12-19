import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { defaults, slug, spaces } from "../community";
import db from "./index";
import * as s from "./schema";

const email = "admin@example.test";
const password = "admin";
const name = "admin";

if (!email || !password)
  throw Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
if (password.length < 12)
  throw Error("ADMIN_PASSWORD must be at least 12 characters");

try {
  await db.transaction(async (tx) => {
    await tx
      .insert(s.spacesTable)
      .values(spaces.map((title) => ({ title, slug: slug(title) })))
      .onConflictDoNothing();

    const [existing] = await tx
      .select()
      .from(s.user)
      .where(eq(s.user.email, email));
    if (existing) {
      console.info(`User ${email} already exists, skipping admin creation.`);
      return;
    }

    const id = crypto.randomUUID();
    const now = new Date();
    await tx.insert(s.user).values({
      id,
      email,
      name,
      emailVerified: true,
      role: "admin",
    });
    await tx.insert(s.account).values({
      id,
      userId: id,
      accountId: id,
      providerId: "credential",
      password: await hashPassword(password),
      createdAt: now,
      updatedAt: now,
    });
    await tx
      .insert(s.profiles)
      .values({ uid: id, data: defaults })
      .onConflictDoNothing();
    console.info(`Admin created: ${email}`);
  });
  console.info("Spaces seeded.");
} finally {
  await db.$client.end();
}
