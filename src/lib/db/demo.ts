import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { defaults, slug, spaces } from "../community";
import type { Transaction } from "./actions/shared";
import { members, profiles, threadSpaces, threads } from "./demo/fixtures";
import db from "./index";
import * as s from "./schema";

const uid = (i: number) => `demo${i}`;
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000);

async function seedMembers(tx: Transaction) {
  for (const [i, [name, bio]] of members.entries()) {
    const id = uid(i),
      email = `${id}@example.test`;
    const [user] = await tx.select().from(s.user).where(eq(s.user.id, id));
    if (user && user.email !== email) throw Error("Demo ID is already in use");
    if (user) continue;
    await tx.insert(s.user).values({
      id,
      email,
      name,
      emailVerified: true,
      role: i ? "user" : "admin",
    });
    await tx.insert(s.account).values({
      id,
      userId: id,
      accountId: id,
      providerId: "credential",
      password: await hashPassword("Lantern-demo-42"),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const extra = profiles[i];
    const interests = extra?.interests ?? [
      ...new Set([spaces[i % 6], "Art", spaces[(i + 2) % 6]]),
    ];
    await tx.insert(s.profiles).values({
      uid: id,
      data: {
        ...defaults,
        bio,
        avatar: i % 6,
        matching: true,
        ...extra,
        interests,
      },
    });
    await tx
      .insert(s.interests)
      .values(interests.map((tag) => ({ uid: id, tag })));
    // Only follow tags that are real spaces ("Taylor Swift", "Studying" aren't).
    const followed = interests.filter((tag) => spaces.includes(tag));
    if (followed.length)
      await tx
        .insert(s.follows)
        .values(followed.map((tag) => ({ uid: id, space: slug(tag) })));
  }
}

async function seedThreads(tx: Transaction) {
  for (const [i, [a, r, body, response, followUp]] of threads.entries()) {
    const author = uid(a);
    const reader = uid(r);
    const space = slug(threadSpaces[i] ?? spaces[i % spaces.length]);
    // Reuse starter posts from the first version of the demo.
    const [old] = await tx
      .select()
      .from(s.posts)
      .where(and(eq(s.posts.uid, author), eq(s.posts.body, body)));
    const post = old?.id ?? `demo-post-${i}`;
    const minutes = 30 + 60 * i;
    if (!old)
      await tx
        .insert(s.posts)
        .values({ id: post, uid: author, body, space, created: ago(minutes) })
        .onConflictDoNothing();
    const [prior] = await tx
      .select()
      .from(s.comments)
      .where(and(eq(s.comments.post, post), eq(s.comments.body, response)));
    const parent = prior?.id ?? `demo-comment-${i}`;
    if (!prior)
      await tx
        .insert(s.comments)
        .values({
          id: parent,
          post,
          body: response,
          uid: reader,
          created: ago(minutes - 7),
        })
        .onConflictDoNothing();
    await tx
      .insert(s.comments)
      .values({
        id: `demo-reply-${i}`,
        post,
        parent,
        body: followUp,
        uid: author,
        created: ago(minutes - 14),
      })
      .onConflictDoNothing();
    await tx
      .insert(s.reactions)
      .values([
        { uid: reader, target: post, kind: "❤️" },
        { uid: author, target: parent, kind: "🤗" },
      ])
      .onConflictDoNothing();
    if (i === 0) {
      for (const [index, kind, target] of [
        [1, "New comment", parent],
        [2, "New reaction", post],
      ] as const) {
        await tx
          .insert(s.notices)
          .values({
            id: `demo-notice-${index}`,
            uid: "demo0",
            actor: reader,
            target,
            kind,
            seen: true,
            created: ago(23 + index),
          })
          .onConflictDoUpdate({
            target: s.notices.id,
            set: { actor: reader, target },
          });
      }
    }
    await tx
      .insert(s.spaceMessages)
      .values([
        {
          id: `demo-chat-${i}`,
          space,
          uid: author,
          body,
          created: ago(minutes),
        },
        {
          id: `demo-chat-reply-${i}`,
          space,
          uid: reader,
          body: response,
          created: ago(minutes - 4),
        },
      ])
      .onConflictDoNothing();
  }
}

async function seedPersonal(tx: Transaction) {
  await tx
    .insert(s.wins)
    .values([
      {
        id: "demo-win-private",
        uid: "demo0",
        body: "Wrote down the questions I want to ask next week.",
      },
      {
        id: "demo-win-ar-exam",
        uid: "demo2",
        body: "لم أستطع أن أفتح كتابًا لأيام، لكنني ذاكرت ثلاثة أيام بكل ما أملك، وحصلت على درجة جيدة في الامتحان. فعلت ما بوسعي، وكان هذا كافيًا.",
        shared: true,
      },
      {
        id: "demo-win-shared",
        uid: "demo1",
        body: "Made it to my pottery class and stayed for tea.",
        shared: true,
      },
    ])
    .onConflictDoNothing();
  await tx
    .insert(s.letters)
    .values([
      {
        id: "demo-letter-private",
        uid: "demo0",
        body: "Dear future me, I hope we still make time to bake on Sundays.",
      },
      {
        id: "demo-letter-signed",
        uid: "demo3",
        body: "إلى أختي، شكرًا لأنك تعرفين متى أحتاج إلى رفقة ومتى أحتاج إلى الهدوء.",
        shared: true,
        anon: false,
      },
      {
        id: "demo-letter-anon",
        uid: "demo1",
        body: "To my younger self,\nI wish you could see how many places we’ve walked together.",
        shared: true,
        anon: true,
      },
      {
        id: "demo-letter-anon-ar",
        uid: "demo2",
        body: "إلى من أغضبني اليوم،\nلست غاضبة منك حقًا، أنا متعبة فقط. سأنام قليلًا ثم أسامحك.",
        shared: true,
        anon: false,
      },
    ])
    .onConflictDoNothing();
  for (const i of [1, 2]) {
    const sender = uid(i === 1 ? 0 : i),
      recipient = uid(i === 1 ? 1 : 0);
    const [room] = await tx
      .insert(s.conversations)
      .values({ id: `demo-room-${i}`, sender, recipient, accepted: i === 1 })
      .onConflictDoNothing()
      .returning();
    if (!room) continue;
    await tx
      .insert(s.participants)
      .values([sender, recipient].map((uid) => ({ uid, room: room.id })));
    if (room.accepted) {
      await tx
        .insert(s.friendships)
        .values({ room: room.id, sender, accepted: true });
      await tx.insert(s.messages).values([
        {
          room: room.id,
          uid: recipient,
          body: "Did you ever get that bread recipe written down?",
          created: ago(8),
        },
        {
          room: room.id,
          uid: sender,
          body: "I did. I’ll bring a copy on Sunday.",
          created: ago(5),
        },
      ]);
    }
  }
  await tx
    .insert(s.notices)
    .values({
      id: "demo-notice-0",
      uid: "demo0",
      actor: "demo2",
      room: "demo-room-2",
      kind: "Connection request",
    })
    .onConflictDoUpdate({
      target: s.notices.id,
      set: { actor: "demo2", room: "demo-room-2" },
    });
  await tx
    .insert(s.posts)
    .values({
      id: "demo-reported",
      uid: "demo1",
      body: "Message me for a discount on my shop’s new prints.",
      space: "art",
      created: ago(1700),
    })
    .onConflictDoNothing();
  await tx
    .insert(s.reports)
    .values({
      id: "demo-report",
      uid: "demo3",
      target: "demo-reported",
      author: "demo1",
      body: "This looks like an ad.",
    })
    .onConflictDoNothing();
}

try {
  await migrate(db, {
    migrationsFolder: "drizzle",
    migrationsTable: "__drizzle_migrations",
    migrationsSchema: "public",
  });
  await db.transaction(async (tx) => {
    await tx
      .insert(s.spacesTable)
      .values(spaces.map((title) => ({ title, slug: slug(title) })))
      .onConflictDoNothing();
    await seedMembers(tx);
    await seedThreads(tx);
    await seedPersonal(tx);
  });
  console.info(
    "Demo ready. Sign in as demo0@example.test with Lantern-demo-42",
  );
} finally {
  await db.$client.end();
}
