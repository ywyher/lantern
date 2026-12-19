import { eq } from "drizzle-orm";
import { auth } from "./auth";
import db from "./db";
import { user } from "./db/schema";
import { env } from "./env/server";

const hits = new Map<string, number[]>();
export async function member(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  if (!session) return;
  const [u] = await db
    .select({
      id: user.id,
      name: user.name,
      role: user.role,
      banned: user.banned,
    })
    .from(user)
    .where(eq(user.id, session.user.id));
  if (u && !u.banned) return u;
}
export function withinLimit(id: string, name: string, max = 15) {
  const key = `${id}:${name}`;
  const recent = (hits.get(key) ?? []).filter((t) => Date.now() - t < 60000);
  if (recent.length >= max) return false;
  hits.set(key, [...recent, Date.now()]);
  return true;
}
/** Route handlers need their own origin check. Server actions have one built in. */
export function limit(request: Request, id: string, name: string, max = 15) {
  if (request.headers.get("origin") !== env.APP_URL) throw Error();
  if (!withinLimit(id, name, max)) throw Error();
}
