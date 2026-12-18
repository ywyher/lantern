import { read, write } from "@/lib/api";
import { changeEntry, react } from "@/lib/db/actions/entries";
import { recordWin, sendChat, writeLetter } from "@/lib/db/actions/journal";
import { publish } from "@/lib/db/actions/publishing";
import { entries } from "@/lib/db/queries/entries";
import { entryFilter } from "@/lib/entries";
export const GET = read(async (viewer, params) => {
  const result = entryFilter.safeParse(Object.fromEntries(params));
  if (!result.success) return new Response(null, { status: 400 });
  return entries(viewer.id, result.data);
});
export const POST = write({
  post: publish,
  comment: publish,
  react: react,
  edit: changeEntry,
  remove: changeEntry,
  share: changeEntry,
  win: recordWin,
  letter: writeLetter,
  chat: sendChat,
});
