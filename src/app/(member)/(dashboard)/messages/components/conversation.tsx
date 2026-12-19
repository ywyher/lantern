"use client";
import ConversationHeader from "@/app/(member)/(dashboard)/messages/components/conversation-header";
import MessageForm from "@/components/chat/message-form";
import MessageLog from "@/components/chat/message-log";
import { sendMessage } from "@/lib/actions/messages";
import { useAction } from "@/lib/hooks/use-action";
import { useEntries } from "@/lib/hooks/use-entries";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { entryQueries } from "@/lib/queries/entries";
import type { Room } from "@/types/community";

export default function Conversation({ room }: { room: Room }) {
  const viewerId = useViewerId();
  const messages = useEntries("dm", room.id);
  const send = useAction(sendMessage, {
    refresh: [[...entryQueries.list._def, viewerId, "dm", room.id]],
  });
  return (
    <section className="flex flex-col gap-5">
      <ConversationHeader room={room} />
      <MessageLog messages={messages} />
      <MessageForm onSend={(body) => send.run({ id: room.id, body })} />
    </section>
  );
}
