"use server";

import type { z } from "zod";
import { mutate } from "@/lib/db/mutations";
import { letters } from "@/lib/db/schema";
import { letterSchema } from "@/lib/schemas";

export async function createLetter(input: z.input<typeof letterSchema>) {
  return mutate(
    { name: "createLetter", schema: letterSchema, input },
    async ({ tx, viewer, data }) => {
      await tx.insert(letters).values({ ...data, uid: viewer.id });
    },
  );
}
