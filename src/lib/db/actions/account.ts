import { eq, sql } from "drizzle-orm";
import { slug, spaces } from "@/lib/community";
import * as s from "../schema";
import { type Action, requireValue } from "./shared";
export const eraseAccount: Action<"erase"> = async ({ tx, viewer: me }) => {
  const uid = me.id;
  await tx.execute(
    sql`delete from verification where value=${uid} or identifier=(select email from "user" where id=${uid})`,
  );
  await tx.delete(s.user).where(eq(s.user.id, uid));
};
export const updateProfile: Action<"profile"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { profile, followInterests } = input;
  requireValue(profile);
  if (profile.role !== "I have hepatitis") {
    profile.type = "";
    profile.course = "";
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
    if (followInterests && spaces.slice(0, 6).includes(tag))
      await tx
        .insert(s.follows)
        .values({ uid, space: slug(tag) })
        .onConflictDoNothing();
  }
};
export const markRead: Action<"read"> = async ({ tx, viewer: me, input }) => {
  const uid = me.id;
  await tx
    .update(s.notices)
    .set({ seen: true })
    .where(
      input.id ? sql`uid=${uid} and id=${input.id}` : eq(s.notices.uid, uid),
    );
};
export const followSpace: Action<"follow"> = async ({
  tx,
  viewer: me,
  input,
}) => {
  const uid = me.id;
  const { id, following } = input;
  if (following)
    await tx.insert(s.follows).values({ uid, space: id }).onConflictDoNothing();
  else
    await tx.execute(
      sql`delete from space_follows where uid=${uid} and space=${id}`,
    );
};
