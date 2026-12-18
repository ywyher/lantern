import { z } from "zod";
export const entryFilter = z.object({
  scope: z.enum([
    "feed",
    "post",
    "sharedWin",
    "space",
    "chat",
    "comments",
    "dm",
    "profile",
    "wins",
    "letters",
    "sharedLetters",
  ]),
  target: z.string().max(100).default(""),
  count: z.coerce.number().int().positive().default(30),
});
export type EntryFilter = z.output<typeof entryFilter>;
