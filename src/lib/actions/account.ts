"use server";

import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { collect } from "@/lib/actions/file";
import { profileSchema, slug, spaces } from "@/lib/community";
import { ensureAuthenticated, mutate, requireValue } from "@/lib/db/mutations";
import { account } from "@/lib/db/queries/account";
import {
  follows,
  interests,
  notices,
  profileMedia,
  profiles,
  uploads,
  user,
} from "@/lib/db/schema";
import { idSchema, profileMediaSchema } from "@/lib/schemas";

const updateProfileSchema = z.object({
  profile: profileSchema,
  followInterests: z.boolean().default(false),
});
const followSchema = z.object({ space: idSchema, following: z.boolean() });

export async function getAccount() {
  return account(await ensureAuthenticated());
}

export async function updateProfile(
  input: z.input<typeof updateProfileSchema>,
) {
  return mutate(
    { name: "updateProfile", schema: updateProfileSchema, input },
    async ({ tx, viewer, data: { profile, followInterests } }) => {
      const uid = viewer.id;
      const data = {
        ...profile,
        interests: [...new Set(profile.interests)],
        ...(profile.role !== "I have hepatitis" && {
          type: "",
          course: "",
          stage: "",
        }),
      };
      await tx
        .insert(profiles)
        .values({ uid, data })
        .onConflictDoUpdate({ target: profiles.uid, set: { data } });
      await tx.delete(interests).where(eq(interests.uid, uid));
      for (const tag of data.interests) {
        await tx.insert(interests).values({ uid, tag });
        if (followInterests && spaces.slice(0, 6).includes(tag))
          await tx
            .insert(follows)
            .values({ uid, space: slug(tag) })
            .onConflictDoNothing();
      }
    },
  );
}

export async function setProfileMedia(
  input: z.input<typeof profileMediaSchema>,
) {
  const result = await mutate(
    { name: "setProfileMedia", schema: profileMediaSchema, input },
    async ({ tx, viewer, data: { field, key } }) => {
      const uid = viewer.id;
      // Serialize concurrent replacements and never take an owner or old key from the client.
      const [profile] = await tx
        .select({ uid: profiles.uid })
        .from(profiles)
        .where(eq(profiles.uid, uid))
        .for("update");
      requireValue(profile);
      await tx
        .delete(profileMedia)
        .where(and(eq(profileMedia.uid, uid), eq(profileMedia.field, field)));
      if (key === null) return;
      const owned = and(eq(uploads.uid, uid), eq(uploads.key, key));
      const [file] = await tx.select().from(uploads).where(owned).for("update");
      requireValue(file);
      const ratio = field === "image" ? 1 : 3;
      requireValue(Math.abs(file.width - file.height * ratio) <= 2);
      await tx.insert(profileMedia).values({ uid, field, source: key });
      await tx.delete(uploads).where(owned);
    },
  );
  if (!result.error) await collect();
  return result;
}

/** Marks one notification as read, or all of them without an ID. */
export async function markNotificationsRead(id?: string) {
  return mutate(
    { name: "markNotificationsRead", schema: idSchema.optional(), input: id },
    async ({ tx, viewer, data }) => {
      await tx
        .update(notices)
        .set({ seen: true })
        .where(
          and(
            eq(notices.uid, viewer.id),
            data ? eq(notices.id, data) : undefined,
          ),
        );
    },
  );
}

export async function followSpace(input: z.input<typeof followSchema>) {
  return mutate(
    { name: "followSpace", schema: followSchema, input },
    async ({ tx, viewer, data: { space, following } }) => {
      const uid = viewer.id;
      if (following)
        await tx.insert(follows).values({ uid, space }).onConflictDoNothing();
      else
        await tx
          .delete(follows)
          .where(and(eq(follows.uid, uid), eq(follows.space, space)));
    },
  );
}

export async function deleteAccount() {
  const result = await mutate(
    { name: "deleteAccount", schema: z.undefined(), input: undefined },
    async ({ tx, viewer }) => {
      await tx.execute(
        sql`delete from verification where value=${viewer.id} or identifier=(select email from "user" where id=${viewer.id})`,
      );
      await tx.delete(user).where(eq(user.id, viewer.id));
    },
  );
  if (!result.error) await collect();
  return result;
}
