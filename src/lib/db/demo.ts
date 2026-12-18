import { hashPassword } from "better-auth/crypto";
import { defaults, slug, spaces } from "../community";
import db from "./index";
import * as s from "./schema";

if (
  process.env.NODE_ENV === "production" ||
  !["localhost", "127.0.0.1"].includes(
    new URL(process.env.DATABASE_URL || "").hostname,
  )
)
  throw Error("Local development only");
const names = ["Sunbird", "PaperBoat", "OliveTree", "ندى", "Moss"];
const password = await hashPassword("Lantern-demo-42");
await db.transaction(async (tx) => {
  if (
    (
      await tx
        .select()
        .from(s.user)
        .where((await import("drizzle-orm")).eq(s.user.id, "demo0"))
    ).length
  )
    return;
  for (const [i, name] of names.entries()) {
    const uid = `demo${i}`;
    await tx.insert(s.user).values({
      id: uid,
      name,
      email: `${uid}@example.test`,
      emailVerified: true,
      role: i ? "user" : "admin",
    });
    await tx.insert(s.account).values({
      id: uid,
      userId: uid,
      accountId: uid,
      providerId: "credential",
      password,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const tags = [spaces[i], "Art"];
    await tx.insert(s.profiles).values({
      uid,
      data: {
        ...defaults,
        avatar: i,
        interests: tags,
        matching: true,
        visible: ["interests"],
        bio: [
          "Bread and quiet mornings.",
          "Learning three chords at a time.",
          "I keep a sketchbook in my backpack.",
          "أحب الكتب والرسم.",
          "Always up for a walk.",
        ][i],
      },
    });
    for (const tag of tags) {
      await tx.insert(s.interests).values({ uid, tag });
      await tx.insert(s.follows).values({ uid, space: slug(tag) });
    }
  }
  for (const [i, body] of [
    "I finally made bread with that starter my neighbour gave me. It’s a little flat but the crust sounds perfect.",
    "What’s the first song on your walking playlist? I’m putting one together for the long way home.",
    "Anyone want to start a cozy game club on Fridays?",
    "أنهيت اليوم أول رواية لي هذا الشهر. ماذا تقرؤون الآن؟",
    "I took my camera on a walk today and came home with ten pictures of the same cat.",
    "I’ve started drawing one thing on my desk every day. Today it was a tiny, very lopsided coffee pot.",
    "I’m new here. It helps to see other people talking about their everyday lives.",
    "Does anyone else have a Sunday ritual with their family?",
  ].entries()) {
    const uid = `demo${i % 5}`,
      space = slug(spaces[i]);
    const [post] = await tx
      .insert(s.posts)
      .values({ uid, body, space, created: new Date(Date.now() - i * 3600000) })
      .returning();
    await tx
      .insert(s.spaceMessages)
      .values({ uid, space, body: "Anyone around for a chat?" });
    if (i < 2) {
      await tx.insert(s.comments).values({
        post: post.id,
        uid: "demo2",
        body: i
          ? "Anything by Fairuz."
          : "Fresh bread is the best smell in the world.",
      });
      await tx
        .insert(s.reactions)
        .values({ uid: "demo3", target: post.id, kind: "❤️" });
    }
  }
  await tx.insert(s.wins).values({
    uid: "demo1",
    body: "Played my guitar again after a month away.",
    shared: true,
  });
  await tx.insert(s.letters).values({
    uid: "demo2",
    body: "To my younger self,\nYou’ll find your way back to the things that bring you joy. Give it time.",
    shared: true,
  });
  const [room] = await tx
    .insert(s.conversations)
    .values({ sender: "demo0", recipient: "demo1", accepted: true })
    .returning();
  await tx
    .insert(s.participants)
    .values(["demo0", "demo1"].map((uid) => ({ room: room.id, uid })));
  await tx.insert(s.messages).values({
    uid: "demo1",
    room: room.id,
    body: "Did you ever get that bread recipe written down?",
  });
});
await db.$client.end();
