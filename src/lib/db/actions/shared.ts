import { sql } from "drizzle-orm";
import type { ParsedCommand } from "@/lib/commands";
import { allowed, visible } from "@/lib/policy";
import type { Entry, Viewer } from "@/types/community";
import type db from "../index";
export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Inputs = { [C in ParsedCommand as C["op"]]: C };
export type Action<Op extends keyof Inputs = keyof Inputs> = (context: {
  tx: Transaction;
  viewer: Viewer;
  input: Inputs[Op];
}) => Promise<void>;
export function requireValue(v: unknown): asserts v {
  if (!v) throw Error("Invalid action");
}
export const tables = {
  comment: "comments",
  win: "wins",
  post: "posts",
  letter: "letters",
  dm: "messages",
  chat: "space_messages",
};

export async function notifyMember(
  tx: Transaction,
  uid: string,
  other: string,
  kind: string,
  context: { target: string } | { room: string },
) {
  if (other !== uid)
    await tx.execute(
      sql`insert into notices(uid,kind,actor,target,room) select uid,${kind},${uid},${"target" in context ? context.target : null},${"room" in context ? context.room : null} from profiles where uid=${other} and data->>'notify'='true' and ${allowed(uid, other)}`,
    );
}

export async function findEntry(tx: Transaction, viewer: string, id: string) {
  const [entry] = (
    await tx.execute<Entry>(
      sql`select * from ${visible(viewer)} where id=${id}`,
    )
  ).rows;
  requireValue(entry);
  return entry;
}
