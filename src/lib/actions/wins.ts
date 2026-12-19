"use server";

import type { z } from "zod";
import { mutate } from "@/lib/db/mutations";
import { wins } from "@/lib/db/schema";
import { winSchema } from "@/lib/schemas";

export async function createWin(input: z.input<typeof winSchema>) {
  return mutate(
    { name: "createWin", schema: winSchema, input },
    async ({ tx, viewer, data: { date, ...win } }) => {
      await tx.insert(wins).values({ ...win, uid: viewer.id, day: date });
    },
  );
}
