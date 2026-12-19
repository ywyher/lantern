/** Says what changed, never the content. Clients refetch with their own access. */
export type LiveEvent =
  | { type: "messages"; room: string }
  | { type: "chat"; space: string };
