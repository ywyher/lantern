import { sql } from "drizzle-orm";
import { headers } from "next/headers";
import type { z } from "zod";
import { member, withinLimit } from "@/lib/member";
import { allowed, visible } from "@/lib/policy";
import type { Entry, Viewer } from "@/types/community";
import db from "./index";

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type ActionResult = { error: string | null };

class ActionError extends Error {}

/** Stops the action and rolls back its transaction when a rule is not met. */
export function requireValue(value: unknown): asserts value {
  if (!value) throw new ActionError("Invalid action");
}

export async function ensureAuthenticated(): Promise<Viewer> {
  const viewer = await member(await headers());
  if (!viewer) throw new Error("Has to be authenticated.");
  return viewer;
}

/** Signs in, rate limits, validates and runs one mutation in a transaction. */
export async function mutate<Schema extends z.ZodType>(
  {
    name,
    schema,
    input,
    max = 30,
  }: { name: string; schema: Schema; input: unknown; max?: number },
  run: (context: {
    tx: Transaction;
    viewer: Viewer;
    data: z.output<Schema>;
  }) => Promise<void>,
): Promise<ActionResult> {
  const viewer = await member(await headers());
  if (!viewer) return { error: "Has to be authenticated." };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { error: "Invalid input" };
  if (!withinLimit(viewer.id, name, max)) return { error: "Too many requests" };
  try {
    await db.transaction((tx) => run({ tx, viewer, data: parsed.data }));
    return { error: null };
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    console.error(`${name} failed:`, error);
    return { error: "Something went wrong" };
  }
}

export const entryTables = {
  comment: "comments",
  win: "wins",
  post: "posts",
  letter: "letters",
  dm: "messages",
  chat: "space_messages",
};

export async function findEntry(tx: Transaction, viewer: string, id: string) {
  const [entry] = (
    await tx.execute<Entry>(
      sql`select * from ${visible(viewer)} where id=${id}`,
    )
  ).rows;
  requireValue(entry);
  return entry;
}

export async function notifyMember(
  tx: Transaction,
  uid: string,
  other: string,
  kind: string,
  context: { target: string } | { room: string },
) {
  if (other === uid) return;
  const target = "target" in context ? context.target : null;
  const room = "room" in context ? context.room : null;
  await tx.execute(
    sql`insert into notices(uid,kind,actor,target,room) select uid,${kind},${uid},${target},${room} from profiles where uid=${other} and data->>'notify'='true' and ${allowed(uid, other)}`,
  );
}
