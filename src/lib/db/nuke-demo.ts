import { inArray, like, or, type SQL, sql } from "drizzle-orm";
import db from "./index";
import * as s from "./schema";

// Combine conditions with OR. With none, match nothing (never "delete everything").
const some = (...c: (SQL | undefined)[]) =>
  or(...c.filter(Boolean)) ?? sql`false`;
const within = (col: Parameters<typeof inArray>[0], ids: string[]) =>
  ids.length ? inArray(col, ids) : undefined;

try {
  await db.transaction(async (tx) => {
    // 1. Collect everything that belongs to the demo.
    const users = (
      await tx
        .select({ id: s.user.id })
        .from(s.user)
        .where(
          sql`${s.user.id} like 'demo%' and ${s.user.email} like '%@example.test'`,
        )
    ).map((r) => r.id);

    const rooms = (
      await tx
        .select({ id: s.conversations.id })
        .from(s.conversations)
        .where(
          some(
            like(s.conversations.id, "demo-%"),
            within(s.conversations.sender, users),
            within(s.conversations.recipient, users),
          ),
        )
    ).map((r) => r.id);

    const posts = (
      await tx
        .select({ id: s.posts.id })
        .from(s.posts)
        .where(some(like(s.posts.id, "demo-%"), within(s.posts.uid, users)))
    ).map((r) => r.id);

    const comments = (
      await tx
        .select({ id: s.comments.id })
        .from(s.comments)
        .where(
          some(
            like(s.comments.id, "demo-%"),
            within(s.comments.uid, users),
            within(s.comments.post, posts),
          ),
        )
    ).map((r) => r.id);

    // 2. Delete children before parents.
    await tx
      .delete(s.messages)
      .where(
        some(within(s.messages.room, rooms), within(s.messages.uid, users)),
      );
    await tx
      .delete(s.friendships)
      .where(some(within(s.friendships.room, rooms)));
    await tx
      .delete(s.participants)
      .where(
        some(
          within(s.participants.room, rooms),
          within(s.participants.uid, users),
        ),
      );
    await tx
      .delete(s.notices)
      .where(
        some(
          like(s.notices.id, "demo-notice-%"),
          within(s.notices.uid, users),
          within(s.notices.actor, users),
          within(s.notices.room, rooms),
        ),
      );
    await tx
      .delete(s.conversations)
      .where(some(within(s.conversations.id, rooms)));

    await tx
      .delete(s.reports)
      .where(
        some(
          like(s.reports.id, "demo-%"),
          within(s.reports.uid, users),
          within(s.reports.author, users),
          within(s.reports.target, posts),
          within(s.reports.target, comments),
        ),
      );
    await tx
      .delete(s.reactions)
      .where(
        some(
          within(s.reactions.uid, users),
          within(s.reactions.target, posts),
          within(s.reactions.target, comments),
        ),
      );
    await tx.delete(s.comments).where(some(within(s.comments.id, comments)));
    await tx
      .delete(s.spaceMessages)
      .where(
        some(
          like(s.spaceMessages.id, "demo-%"),
          within(s.spaceMessages.uid, users),
        ),
      );
    await tx.delete(s.posts).where(some(within(s.posts.id, posts)));

    await tx
      .delete(s.wins)
      .where(some(like(s.wins.id, "demo-%"), within(s.wins.uid, users)));
    await tx
      .delete(s.letters)
      .where(some(like(s.letters.id, "demo-%"), within(s.letters.uid, users)));
    await tx.delete(s.interests).where(some(within(s.interests.uid, users)));
    await tx.delete(s.follows).where(some(within(s.follows.uid, users)));
    await tx.delete(s.profiles).where(some(within(s.profiles.uid, users)));

    // 3. Auth rows last. If you have a sessions table without ON DELETE CASCADE,
    //    delete it here first, e.g.:
    //    await tx.delete(s.session).where(some(within(s.session.userId, users)));
    await tx.delete(s.account).where(some(within(s.account.userId, users)));
    await tx.delete(s.user).where(some(within(s.user.id, users)));

    console.info(
      `Removed demo data: ${users.length} users, ${posts.length} posts, ${comments.length} comments, ${rooms.length} conversations.`,
    );
  });
} finally {
  await db.$client.end();
}
