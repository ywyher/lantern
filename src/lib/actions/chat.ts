"use server";

import { z } from "zod";
import { mutate } from "@/lib/db/mutations";
import { spaceMessages } from "@/lib/db/schema";
import { publishLive } from "@/lib/live";
import { messageSchema, spaceSchema } from "@/lib/schemas";

const chatSchema = z.object({ space: spaceSchema, body: messageSchema });

export async function sendChatMessage(input: z.input<typeof chatSchema>) {
  return mutate(
    { name: "sendChatMessage", schema: chatSchema, input },
    async ({ tx, viewer, data }) => {
      await tx.insert(spaceMessages).values({ ...data, uid: viewer.id });
      await publishLive(tx, { type: "chat", space: data.space });
    },
  );
}
