import ky from "ky";
import type { Command } from "@/lib/commands";
export const endpoints = {
  profileMedia: "/api/account",
  erase: "/api/account",
  profile: "/api/account",
  read: "/api/account",
  follow: "/api/account",
  block: "/api/directory",
  request: "/api/directory",
  accept: "/api/conversations",
  decline: "/api/conversations",
  mute: "/api/conversations",
  friend: "/api/conversations",
  dm: "/api/conversations",
  leave: "/api/conversations",
  report: "/api/reports",
  moderate: "/api/reports",
  suspend: "/api/reports",
  dismiss: "/api/reports",
  post: "/api/entries",
  comment: "/api/entries",
  react: "/api/entries",
  edit: "/api/entries",
  remove: "/api/entries",
  share: "/api/entries",
  win: "/api/entries",
  letter: "/api/entries",
  chat: "/api/entries",
} as const satisfies Record<Command["op"], string>;
export async function submitCommand(input: Command) {
  await ky.post(endpoints[input.op], { json: input });
}
