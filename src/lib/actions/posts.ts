"use server";

import type { z } from "zod";
import { claimAttachment } from "@/lib/db/attachments";
import { mutate, requireValue } from "@/lib/db/mutations";
import { postImages, posts } from "@/lib/db/schema";
import { postSchema } from "@/lib/schemas";

export async function createPost(input: z.input<typeof postSchema>) {
  return mutate(
    { name: "createPost", schema: postSchema, input },
    async ({ tx, viewer, data }) => {
      requireValue(data.body || data.key || data.gif);
      const [post] = await tx
        .insert(posts)
        .values({ uid: viewer.id, body: data.body, space: data.space })
        .returning({ id: posts.id });
      const attachment = await claimAttachment(tx, viewer.id, data);
      if (!attachment) return;
      const { type: _type, ...image } = attachment;
      await tx.insert(postImages).values({ ...image, post_id: post.id });
    },
  );
}
