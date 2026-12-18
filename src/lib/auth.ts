import { randomBytes } from "node:crypto";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import { loginSchema } from "./community";
import db from "./db";
import * as schema from "./db/schema";
import { env } from "./env/server";

const mail = !!(env.RESEND_API_KEY && env.RESEND_FROM_EMAIL);
async function send(
  { url, user }: { url: string; user: { email: string } },
  subject: string,
) {
  if (!mail) {
    if (process.env.NODE_ENV === "development")
      console.info("Local mailbox", url);
    return;
  }
  const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
    from: env.RESEND_FROM_EMAIL || "",
    to: user.email,
    subject,
    text: `${subject}\n${url}`,
  });
  if (error) throw new Error("Email unavailable");
}
const local = globalThis as typeof globalThis & { lanternSecret?: string };
local.lanternSecret ??= randomBytes(32).toString("hex");
export const auth = betterAuth({
  baseURL: env.APP_URL,
  secret:
    env.BETTER_AUTH_SECRET ||
    (process.env.NODE_ENV === "development" ? local.lanternSecret : undefined),
  database: drizzleAdapter(db, { provider: "pg", schema }),
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;
      const identifier = ctx.body?.email;
      if (!loginSchema.shape.name.unwrap().safeParse(identifier).success)
        return;
      // Resolve exact unique names inside the same rate-limited sign-in flow.
      const [member] = await db
        .select({ email: schema.user.email })
        .from(schema.user)
        .where(eq(schema.user.name, identifier));
      if (!member) {
        if (typeof ctx.body.password === "string")
          await ctx.context.password.hash(ctx.body.password);
        throw new APIError("UNAUTHORIZED", {
          code: "INVALID_EMAIL_OR_PASSWORD",
          message: "Invalid email or password",
        });
      }
      return { context: { body: { ...ctx.body, email: member.email } } };
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (u) => {
          loginSchema.shape.name.parse(u.name);
          return { data: { ...u, image: "default" } };
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: mail,
    minPasswordLength: 8,
    sendResetPassword: (d) =>
      send(d, "Reset your Lantern password · إعادة تعيين كلمة المرور"),
    revokeSessionsOnPasswordReset: true,
  },
  emailVerification: {
    sendOnSignUp: mail,
    autoSignInAfterVerification: true,
    sendVerificationEmail: (d) =>
      send(d, "Verify your Lantern email · تأكيد البريد الإلكتروني"),
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 8 },
      "/sign-up/email": { window: 60, max: 5 },
    },
  },
  plugins: [nextCookies()],
});
