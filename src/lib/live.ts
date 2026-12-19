import { sql } from "drizzle-orm";
import { Client } from "pg";
import { env } from "@/lib/env/server";
import type { LiveEvent } from "@/types/live";
import type { Transaction } from "./db/mutations";
import { directDatabaseUrl } from "./db/url";

const channel = "lantern_live";
/** Without members, every signed-in listener receives the event. */
type Envelope = { event: LiveEvent; members?: string[] };
type Listener = {
  uid: string;
  send: (event: LiveEvent) => void;
  /** Runs on every database connection. Earlier events may have been missed. */
  ready: () => void;
};

// Survives hot reloads so development keeps a single database listener.
const shared = globalThis as typeof globalThis & {
  lanternLive?: {
    listeners: Set<Listener>;
    client?: Promise<Client>;
    active?: Client;
  };
};
shared.lanternLive ??= { listeners: new Set() };
const state = shared.lanternLive;

/** Postgres delivers this only once the surrounding transaction commits. */
export async function publishLive(
  tx: Transaction,
  event: LiveEvent,
  members?: string[],
) {
  const envelope: Envelope = { event, members };
  await tx.execute(
    sql`select pg_notify(${channel}, ${JSON.stringify(envelope)})`,
  );
}

async function connect() {
  const client = new Client({
    connectionString: directDatabaseUrl(env.DATABASE_URL),
    keepAlive: true,
  });
  client.on("error", () => client.end().catch(() => {}));
  client.once("end", () => {
    if (state.active !== client) return;
    state.active = undefined;
    state.client = undefined;
    if (state.listeners.size) setTimeout(listen, 1000);
  });
  client.on("notification", ({ payload }) => {
    if (!payload) return;
    const { event, members } = JSON.parse(payload) as Envelope;
    for (const listener of state.listeners)
      if (!members || members.includes(listener.uid)) listener.send(event);
  });
  try {
    await client.connect();
    await client.query(`listen ${channel}`);
  } catch (error) {
    client.end().catch(() => {});
    throw error;
  }
  state.active = client;
  for (const listener of state.listeners) listener.ready();
  return client;
}

function listen() {
  if (!state.listeners.size) return;
  state.client ??= connect().catch((error) => {
    state.client = undefined;
    console.error("Live updates unavailable:", error);
    if (state.listeners.size) setTimeout(listen, 1000);
    throw error;
  });
  // Nobody may be left by the time the connection is ready.
  state.client.then(stopWhenIdle, () => {});
}

/** An idle connection would keep a serverless database awake. */
function stopWhenIdle() {
  const client = state.active;
  if (state.listeners.size || !client) return;
  state.active = undefined;
  state.client = undefined;
  client.end().catch(() => {});
}

export function subscribeLive(listener: Listener) {
  state.listeners.add(listener);
  if (state.active) listener.ready();
  else listen();
  return () => {
    state.listeners.delete(listener);
    stopWhenIdle();
  };
}
