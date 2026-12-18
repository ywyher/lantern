import type { Viewer } from "@/types/community";
import { collect } from "./actions/file";
import { type Command, command } from "./commands";
import db from "./db";
import type { Action } from "./db/actions/shared";
import { limit, member } from "./member";
export function read<T>(
  load: (viewer: Viewer, params: URLSearchParams) => Promise<T>,
) {
  return async (request: Request) => {
    const viewer = await member(request.headers);
    if (!viewer) return new Response(null, { status: 401 });
    const result = await load(viewer, new URL(request.url).searchParams);
    if (result instanceof Response) return result;
    return Response.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  };
}
export function write(handlers: { [Op in Command["op"]]?: Action<Op> }) {
  return async (request: Request) => {
    const viewer = await member(request.headers);
    if (!viewer) return new Response(null, { status: 401 });
    const parsed = command.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return new Response(null, { status: 400 });
    const input = parsed.data,
      handler = handlers[input.op] as Action | undefined;
    if (!handler) return new Response(null, { status: 400 });
    try {
      limit(request, viewer.id, input.op, input.op === "request" ? 5 : 30);
    } catch {
      return new Response(null, { status: 429 });
    }
    try {
      await db.transaction((tx) => handler({ tx, viewer, input }));
    } catch (error) {
      if (error instanceof Error && error.message === "Invalid action")
        return new Response(null, { status: 400 });
      throw error;
    }
    if (["remove", "erase", "moderate", "profileMedia"].includes(input.op))
      await collect();
    return Response.json({ ok: true });
  };
}
