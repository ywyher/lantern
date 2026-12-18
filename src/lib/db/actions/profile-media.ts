import { and, eq } from "drizzle-orm";
import { profileMedia, profiles, uploads } from "../schema";
import { type Action, requireValue } from "./shared";

export const setProfileMedia: Action<"profileMedia"> = async ({
  viewer,
  tx,
  input,
}) => {
  const { field, key } = input;
  // Serialize concurrent replacements and never take an owner or old key from the client.
  const [profile] = await tx
    .select({ uid: profiles.uid })
    .from(profiles)
    .where(eq(profiles.uid, viewer.id))
    .for("update");
  requireValue(profile);
  await tx
    .delete(profileMedia)
    .where(and(eq(profileMedia.uid, viewer.id), eq(profileMedia.field, field)));
  if (key === null) return;
  const claimed = and(eq(uploads.uid, viewer.id), eq(uploads.key, key));
  const [file] = await tx.select().from(uploads).where(claimed).for("update");
  requireValue(file);
  const ratio = field === "image" ? 1 : 3;
  requireValue(Math.abs(file.width - file.height * ratio) <= 2);
  await tx.insert(profileMedia).values({ uid: viewer.id, field, source: key });
  await tx.delete(uploads).where(claimed);
};
