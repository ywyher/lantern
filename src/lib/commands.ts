import { z } from "zod";
import { profileSchema } from "./community";
export const gifSchema = z.object({
  url: z.url().regex(/^https:\/\/([a-z0-9-]+\.)*klipy\.(com|co)\//i),
  width: z.number().int().positive().max(5000),
  height: z.number().int().positive().max(5000),
});

export type Gif = z.infer<typeof gifSchema>;
export const profileField = z.enum(["image", "banner"]);
export type ProfileField = z.infer<typeof profileField>;
const id = z.string().min(1).max(100);
const body = z.string().trim().min(1).max(8000);
const message = body.max(2000);
const media = {
  gif: gifSchema.optional(),
  key: z.uuid().optional(),
  alt: z.string().max(150).default(""),
  body: z.string().trim().max(8000).default(""),
};
const shared = z.boolean().default(false);
const space = z.string().min(1).max(50);
const target = <T extends string>(op: T) => z.object({ op: z.literal(op), id });
export const command = z.discriminatedUnion("op", [
  z
    .object({
      op: z.literal("profileMedia"),
      field: profileField,
      key: z.uuid().nullable(),
    })
    .strict(),
  z.object({
    op: z.literal("profile"),
    profile: profileSchema,
    followInterests: z.boolean().default(false),
  }),
  z.object({ op: z.literal("erase") }),
  z.object({ op: z.literal("read"), id: id.optional() }),
  target("follow").extend({ following: z.boolean() }),
  target("block"),
  target("request").extend({ fromProfile: z.boolean().optional() }),
  target("accept"),
  target("decline"),
  target("friend"),
  target("leave"),
  target("mute").extend({ muted: z.boolean() }),
  target("dm").extend({ body: message }),
  target("report").extend({ body }),
  target("moderate"),
  target("suspend"),
  target("dismiss"),
  z.object({ op: z.literal("post"), space: space.optional(), ...media }),
  target("comment").extend({
    ...media,
    parent: id.optional(),
  }),
  z.object({ op: z.literal("chat"), space, body: message }),
  z.object({
    op: z.literal("win"),
    body: body.max(300),
    shared,
    date: z.iso.date().optional(),
    note: z.string().max(300).default(""),
  }),
  z.object({
    op: z.literal("letter"),
    body,
    shared,
    anon: z.boolean().default(true),
  }),
  target("react").extend({ body: z.enum(["❤️", "🤗"]) }),
  target("edit").extend({ body }),
  target("remove"),
  target("share").extend({ shared: z.boolean() }),
]);
export type Command = z.input<typeof command>;
export type ParsedCommand = z.output<typeof command>;
