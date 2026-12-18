import { eq, sql } from "drizzle-orm";
import type { z } from "zod";
import type { Entry, Room, State } from "@/types/community";
import { collect } from "../actions/file";
import { type command, slug, spaces } from "../community";
import { allowed, match, publicProfile, visible } from "../policy";
import db from "./index";
import * as s from "./schema";

function requireValue(v: unknown): asserts v {
  if (!v) throw Error("Invalid action");
}
const tables = {
  comment: "comments",
  win: "wins",
  post: "posts",
  letter: "letters",
  dm: "messages",
  chat: "space_messages",
};
export async function mutate(me: State["me"], input: z.output<typeof command>) {
  const { op, id, flag, anon, body, space, parent, key, gif, profile } = input;
  const uid = me.id;
  await db.transaction(async (tx) => {
    const rows = async <T extends Record<string, unknown>>(
      q: ReturnType<typeof sql>,
    ) => (await tx.execute<T>(q)).rows;
    const notify = async (other: string, kind: string) => {
      if (other !== uid)
        await tx.execute(
          sql`insert into notices(uid,kind) select uid,${kind} from profiles where uid=${other} and data->>'notify'='true' and ${allowed(uid, other)}`,
        );
    };
    if (op === "erase") {
      await tx.execute(
        sql`delete from verification where value=${uid} or identifier=(select email from "user" where id=${uid})`,
      );
      await tx.delete(s.user).where(eq(s.user.id, uid));
      return;
    }
    if (op === "profile") {
      requireValue(profile);
      if (profile.role !== "I have hepatitis") {
        profile.type = "";
        profile.stage = "";
      }
      profile.interests = [...new Set(profile.interests)];
      await tx
        .insert(s.profiles)
        .values({ uid, data: profile })
        .onConflictDoUpdate({ target: s.profiles.uid, set: { data: profile } });
      await tx.delete(s.interests).where(eq(s.interests.uid, uid));
      for (const tag of profile.interests) {
        await tx.insert(s.interests).values({ uid, tag });
        if (flag && spaces.slice(0, 6).includes(tag))
          await tx
            .insert(s.follows)
            .values({ uid, space: slug(tag) })
            .onConflictDoNothing();
      }
      return;
    }
    if (op === "read") {
      await tx
        .update(s.notices)
        .set({ seen: true })
        .where(eq(s.notices.uid, uid));
      return;
    }
    if (op === "follow") {
      if (flag)
        await tx
          .insert(s.follows)
          .values({ uid, space: id })
          .onConflictDoNothing();
      else
        await tx.execute(
          sql`delete from space_follows where uid=${uid} and space=${id}`,
        );
      return;
    }
    if (op === "block") {
      requireValue(id !== uid);
      await tx
        .insert(s.blocks)
        .values({ uid, other: id })
        .onConflictDoNothing();
      await tx.execute(
        sql`update conversations set closed=true where ${uid} in (sender,recipient) and ${id} in (sender,recipient)`,
      );
      return;
    }
    if (op === "request") {
      requireValue(id !== uid);
      const ps = await tx
        .select()
        .from(s.profiles)
        .where(
          sql`uid in (${id},${uid}) and data->>'matching'='true' and ${allowed(uid, id)}`,
        );
      requireValue(
        ps.length === 2 &&
          match(publicProfile(ps[0].data), publicProfile(ps[1].data)).score,
      );
      const [room] = await tx
        .insert(s.conversations)
        .values({ sender: uid, recipient: id })
        .returning();
      await tx
        .insert(s.participants)
        .values([uid, id].map((uid) => ({ uid, room: room.id })));
      await notify(id, "Connection request");
      return;
    }
    if (["dm", "mute", "accept", "decline", "friend", "leave"].includes(op)) {
      const [room] = await rows<Room>(
        sql`select * from conversations where id=${id} and ${uid} in (sender,recipient) and not closed and allowed(${uid},sender) and allowed(${uid},recipient) for update`,
      );
      requireValue(room);
      const other = room.sender === uid ? room.recipient : room.sender;
      if (op === "leave" || op === "decline") {
        await tx
          .update(s.conversations)
          .set({ closed: true })
          .where(eq(s.conversations.id, id));
        return;
      }
      if (op === "accept") {
        requireValue(room.recipient === uid && !room.accepted);
        await tx
          .update(s.conversations)
          .set({ accepted: true })
          .where(eq(s.conversations.id, id));
        await notify(other, "Connected");
        return;
      }
      requireValue(room.accepted);
      if (op === "mute")
        await tx.execute(
          sql`update participants set muted=${flag} where room=${id} and uid=${uid}`,
        );
      if (op === "friend") {
        const [f] = await tx
          .select()
          .from(s.friendships)
          .where(eq(s.friendships.room, id));
        if (f) {
          requireValue(!f.accepted && f.sender === other);
          await tx
            .update(s.friendships)
            .set({ accepted: true })
            .where(eq(s.friendships.room, id));
        } else await tx.insert(s.friendships).values({ sender: uid, room: id });
        await notify(other, f ? "New friend" : "Friend request");
      }
      if (op === "dm") {
        requireValue(body && body.length <= 2000);
        await tx.insert(s.messages).values({ uid, room: id, body });
        if (
          (
            await rows(
              sql`select from participants where room=${id} and uid=${other} and not muted`,
            )
          ).length
        )
          await notify(other, "New message");
      }
      return;
    }
    if (["dismiss", "moderate", "suspend"].includes(op)) {
      requireValue(me.role === "admin");
      const [r] = await tx
        .update(s.reports)
        .set({ action: op, reviewer: uid })
        .where(sql`id=${id} and action is null`)
        .returning();
      requireValue(r);
      if (op === "moderate")
        for (const table of Object.values(tables))
          await tx.execute(
            sql`delete from ${sql.identifier(table)} where id=${r.target}`,
          );
      if (op === "suspend") {
        requireValue(r.author !== uid);
        await tx
          .update(s.user)
          .set({ banned: true })
          .where(eq(s.user.id, r.author));
        await tx.delete(s.session).where(eq(s.session.userId, r.author));
      }
      return;
    }
    if (op === "chat") {
      requireValue(body && space && body.length <= 2000);
      await tx.insert(s.spaceMessages).values({ uid, body, space });
      return;
    }
    if (op === "letter") {
      requireValue(body);
      await tx.insert(s.letters).values({ uid, body, shared: flag, anon });
      return;
    }
    if (op === "win") {
      requireValue(body && body.length <= 300);
      await tx
        .insert(s.wins)
        .values({ uid, body, shared: flag, note: input.note, day: input.date });
      return;
    }
    const get = async (target: string) =>
      (
        await rows<Entry>(sql`select * from ${visible(uid)} where id=${target}`)
      )[0];
    if (op === "post" || op === "comment") {
      requireValue((body || key || gif) && !(key && gif));
      let target = "";
      if (op === "post") {
        requireValue(!gif);
        target = (
          await tx.insert(s.posts).values({ uid, body, space }).returning()
        )[0].id;
      } else {
        const root = await get(id);
        requireValue(
          root &&
            (root.kind === "post" || (root.kind === "win" && root.shared)),
        );
        const p = parent ? await get(parent) : undefined;
        if (parent) requireValue(p?.kind === "comment" && p.root === id);
        target = (
          await tx
            .insert(s.comments)
            .values({ uid, body, parent: p?.parent || parent, [root.kind]: id })
            .returning()
        )[0].id;
        if (root.uid) await notify(root.uid, "New comment");
        if (p?.uid && p.uid !== root.uid) await notify(p.uid, "New reply");
      }
      if (key) {
        const [upload] = await tx
          .select()
          .from(s.uploads)
          .where(sql`key=${key} and uid=${uid}`)
          .for("update");
        requireValue(upload);
        const media = {
          source: key,
          width: upload.width,
          height: upload.height,
          alt_text: input.alt,
        };
        if (op === "post")
          await tx.insert(s.postImages).values({ ...media, post_id: target });
        else
          await tx
            .insert(s.attachments)
            .values({ ...media, comment_id: target, type: "image" });
        await tx.delete(s.uploads).where(eq(s.uploads.key, key));
      }
      if (gif)
        await tx.insert(s.attachments).values({
          comment_id: target,
          type: "gif",
          source: gif.url,
          width: gif.width,
          height: gif.height,
          alt_text: input.alt,
        });
      return;
    }
    const item = await get(id);
    requireValue(item?.uid);
    const table = sql.identifier(tables[item.kind]);
    if (op === "report") {
      requireValue(body);
      await tx
        .insert(s.reports)
        .values({ uid, body, target: id, author: item.uid });
      return;
    }
    if (op === "react") {
      requireValue(
        item.shared &&
          !["dm", "chat"].includes(item.kind) &&
          (body === "❤️" || body === "🤗"),
      );
      const deleted = await tx.execute(
        sql`delete from reactions where uid=${uid} and target=${id} and kind=${body}`,
      );
      if (!deleted.rowCount) {
        await tx
          .insert(s.reactions)
          .values({ uid, target: id, kind: body })
          .onConflictDoUpdate({
            target: [s.reactions.uid, s.reactions.target],
            set: { kind: body },
          });
        await notify(item.uid, "New reaction");
      }
      return;
    }
    requireValue(item.uid === uid);
    if (op === "edit") {
      requireValue(body);
      await tx.execute(sql`update ${table} set body=${body} where id=${id}`);
    }
    if (op === "remove")
      await tx.execute(sql`delete from ${table} where id=${id}`);
    if (op === "share") {
      requireValue(item.kind === "letter" || item.kind === "win");
      await tx.execute(sql`update ${table} set shared=${flag} where id=${id}`);
    }
  });
  if (["remove", "erase", "moderate"].includes(op)) await collect();
}
