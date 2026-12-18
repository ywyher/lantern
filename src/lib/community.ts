import { z } from "zod";
export const spaces = [
  "Cooking",
  "Music",
  "Gaming",
  "Books",
  "Fitness",
  "Art",
  "Newly Diagnosed",
  "Family & Caregivers",
];
export const slug = (s: string) => s.toLowerCase().replace(/ & | /g, "-");
export const roles = [
  "I have hepatitis",
  "Family or friend",
  "Caregiver",
  "Here to learn",
];
export const types = ["A", "B", "C", "Not sure", "Prefer not to say"];
export const stages = [
  "Just diagnosed",
  "On treatment",
  "Managing long term",
  "Cured",
  "Prefer not to say",
];
export const intents = [
  "Make friends",
  "Find understanding",
  "Share my experience",
  "Ask questions",
  "Just browse",
];
export const fields = [
  "role",
  "type",
  "stage",
  "interests",
  "spaces",
  "intents",
] as const;
export const profileSchema = z.object({
  role: z.enum(roles).or(z.literal("")).default(""),
  type: z.enum(types).or(z.literal("")).default(""),
  stage: z.enum(stages).or(z.literal("")).default(""),
  interests: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  intents: z.array(z.enum(intents)).max(5).default([]),
  visible: z.array(z.enum(fields)).default([]),
  matching: z.boolean().default(false),
  notify: z.boolean().default(true),
  avatar: z.number().int().min(0).max(5).default(0),
  bio: z.string().max(220).default(""),
});
export type Profile = z.infer<typeof profileSchema>;
export const defaults = profileSchema.parse({});
export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(128),
  name: z
    .string()
    .regex(/^[\p{L}\p{N}_-]{3,24}$/u)
    .optional(),
});
export const gifSchema = z.object({
  url: z.url().regex(/^https:\/\/([a-z0-9-]+\.)*klipy\.(com|co)\//i),
  width: z.number().int().positive().max(5000),
  height: z.number().int().positive().max(5000),
});
export const actions = [
  "profile",
  "follow",
  "post",
  "comment",
  "win",
  "letter",
  "edit",
  "remove",
  "share",
  "react",
  "chat",
  "dm",
  "request",
  "accept",
  "decline",
  "friend",
  "block",
  "mute",
  "leave",
  "report",
  "dismiss",
  "suspend",
  "moderate",
  "read",
  "erase",
] as const;
export const command = z.object({
  op: z.enum(actions),
  id: z.string().max(100).default(""),
  body: z.string().trim().max(8000).default(""),
  space: z.string().max(50).optional(),
  parent: z.string().max(100).optional(),
  flag: z.boolean().default(false),
  anon: z.boolean().default(false),
  date: z.iso.date().optional(),
  note: z.string().max(300).default(""),
  key: z.uuid().optional(),
  alt: z.string().max(150).default(""),
  gif: gifSchema.optional(),
  profile: profileSchema.optional(),
});
export type Command = z.input<typeof command>;
