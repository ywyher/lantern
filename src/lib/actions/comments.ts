"use server";

import type { z } from "zod";
import { claimAttachment } from "@/lib/db/attachments";
import {
  findEntry,
  mutate,
  notifyMember,
  requireValue,
} from "@/lib/db/mutations";
import { attachments, comments } from "@/lib/db/schema";
import { commentSchema } from "@/lib/schemas";

export async function createComment(input: z.input<typeof commentSchema>) {
  return mutate(
    { name: "createComment", schema: commentSchema, input },
    async ({ tx, viewer, data }) => {
      requireValue(data.body || data.key || data.gif);
      const root = await findEntry(tx, viewer.id, data.id);
      requireValue(
        root.kind === "post" || (root.kind === "win" && root.shared),
      );
      const parent = data.parent
        ? await findEntry(tx, viewer.id, data.parent)
        : undefined;
      if (parent)
        requireValue(parent.kind === "comment" && parent.root === root.id);

      const [comment] = await tx
        .insert(comments)
        .values({
          uid: viewer.id,
          body: data.body,
          // Threads are one level deep, so replies join the top comment.
          parent: parent?.parent || parent?.id,
          [root.kind]: root.id,
        })
        .returning({ id: comments.id });
      const attachment = await claimAttachment(tx, viewer.id, data);
      if (attachment)
        await tx
          .insert(attachments)
          .values({ ...attachment, comment_id: comment.id });

      const target = { target: comment.id };
      if (root.uid)
        await notifyMember(tx, viewer.id, root.uid, "New comment", target);
      if (parent?.uid && parent.uid !== root.uid)
        await notifyMember(tx, viewer.id, parent.uid, "New reply", target);
    },
  );
}
