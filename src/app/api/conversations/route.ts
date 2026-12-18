import { read, write } from "@/lib/api";
import { updateConversation } from "@/lib/db/actions/conversations";
import { conversations } from "@/lib/db/queries/conversations";
export const GET = read(async (viewer) => conversations(viewer.id));
export const POST = write({
  accept: updateConversation,
  decline: updateConversation,
  mute: updateConversation,
  friend: updateConversation,
  dm: updateConversation,
  leave: updateConversation,
});
