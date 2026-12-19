import { z } from "zod";

export const gifSchema = z.object({
  url: z.url().regex(/^https:\/\/([a-z0-9-]+\.)*klipy\.(com|co)\//i),
  width: z.number().int().positive().max(5000),
  height: z.number().int().positive().max(5000),
});
export type Gif = z.infer<typeof gifSchema>;

export const profileField = z.enum(["image", "banner"]);
export type ProfileField = z.infer<typeof profileField>;

export const idSchema = z.string().min(1).max(100);
export const spaceSchema = z.string().min(1).max(50);
export const bodySchema = z.string().trim().min(1).max(8000);
export const messageSchema = bodySchema.max(2000);

const attachment = {
  body: z.string().trim().max(8000).default(""),
  gif: gifSchema.optional(),
  key: z.uuid().optional(),
  alt: z.string().max(150).default(""),
};

export const postSchema = z.object({
  space: spaceSchema.optional(),
  ...attachment,
});
export const commentSchema = z.object({
  id: idSchema,
  parent: idSchema.optional(),
  ...attachment,
});
export const winSchema = z.object({
  body: bodySchema.max(300),
  shared: z.boolean().default(false),
  date: z.iso.date().optional(),
  note: z.string().max(300).default(""),
});
export const letterSchema = z.object({
  body: bodySchema,
  shared: z.boolean().default(false),
  anon: z.boolean().default(true),
});
export const directMessageSchema = z.object({
  id: idSchema,
  body: messageSchema,
});
export const profileMediaSchema = z
  .object({ field: profileField, key: z.uuid().nullable() })
  .strict();
