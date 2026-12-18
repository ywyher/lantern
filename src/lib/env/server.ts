import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const optional = z.string().optional();
export const env = createEnv({
  server: {
    APP_URL: z.url(),
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32).optional(),
    RESEND_API_KEY: optional,
    RESEND_FROM_EMAIL: optional,
    KLIPY_API_KEY: optional,
    S3_ACCOUNT_ID: optional,
    S3_ACCESS_KEY_ID: optional,
    S3_SECRET_ACCESS_KEY: optional,
    S3_BUCKET_NAME: optional,
  },
  emptyStringAsUndefined: true,
  experimental__runtimeEnv: process.env,
});
