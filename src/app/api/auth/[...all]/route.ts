import { auth } from "@/lib/auth";
import { loginSchema } from "@/lib/community";

async function handle(r: Request) {
  const path = new URL(r.url).pathname.slice(10);
  if (
    !/^(sign-up\/email|sign-in\/email|sign-out|change-password|request-password-reset|reset-password(\/[^/]+)?|verify-email|send-verification-email|get-session)$/.test(
      path,
    )
  )
    return new Response(null, { status: 404 });
  if (path === "sign-up/email") {
    const data = await r
      .clone()
      .json()
      .catch(() => null);
    if (!data?.name || !loginSchema.safeParse(data).success)
      return Response.json({ error: "Invalid username" }, { status: 400 });
  }
  return auth.handler(r);
}

export { handle as GET, handle as POST };
