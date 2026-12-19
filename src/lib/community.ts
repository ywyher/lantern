import { z } from "zod";
export const spaces = [
  "Studying",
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
export const courses = ["Acute", "Chronic", "Not sure", "Prefer not to say"];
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
  "course",
  "stage",
  "interests",
  "spaces",
  "intents",
] as const;
export const profileSchema = z.object({
  role: z.enum(roles).or(z.literal("")).default(""),
  course: z.enum(courses).or(z.literal("")).default(""),
  type: z.enum(types).or(z.literal("")).default(""),
  stage: z.enum(stages).or(z.literal("")).default(""),
  interests: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  intents: z.array(z.enum(intents)).max(5).default([]),
  visible: z.array(z.enum(fields)).default([]),
  messageRequests: z.boolean().default(false),
  matching: z.boolean().default(false),
  notify: z.boolean().default(true),
  avatar: z.number().int().min(0).max(5).default(0),
  bio: z.string().max(220).default(""),
});
export type Profile = z.infer<typeof profileSchema>;
export const defaults = profileSchema.parse({});
export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(4).max(128),
  name: z
    .string()
    .regex(/^[\p{L}\p{N}_-]{3,24}$/u)
    .optional(),
});
