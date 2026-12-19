"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import BlockUser from "@/components/user/block-user";
import { requestConversation } from "@/lib/actions/members";
import { useAction } from "@/lib/hooks/use-action";
import { useConversations } from "@/lib/hooks/use-conversations";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { memberQueries } from "@/lib/queries/members";
import { messageQueries } from "@/lib/queries/messages";
import { otherMember } from "@/lib/utils/conversation";
import type { Person } from "@/types/community";

export default function ContactUser({ person }: { person: Person }) {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  const room = useConversations().find(
    (conversation) => otherMember(conversation, viewerId) === person.id,
  );
  const request = useAction(requestConversation, {
    refresh: [messageQueries._def, memberQueries._def],
  });
  const roomLabel = room?.accepted
    ? t("chat")
    : room?.sender === viewerId
      ? t("pending")
      : t("messageRequest");
  return (
    <div className="flex flex-wrap items-center gap-2">
      {room ? (
        <Button asChild variant="outline">
          <Link href={`/messages?room=${room.id}`}>{roomLabel}</Link>
        </Button>
      ) : (
        person.canRequest && (
          <Button
            type="button"
            disabled={request.isPending}
            onClick={() => request.run({ id: person.id, fromProfile: true })}
          >
            {t("sendMessageRequest")}
          </Button>
        )
      )}
      <BlockUser id={person.id} />
    </div>
  );
}
