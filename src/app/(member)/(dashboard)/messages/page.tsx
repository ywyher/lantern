"use client";
import Link from "next/link";
import { useQueryState } from "nuqs";
import Conversation from "@/app/(member)/(dashboard)/messages/components/conversation";
import ConversationRow from "@/app/(member)/(dashboard)/messages/components/conversation-row";
import RequestRow from "@/app/(member)/(dashboard)/messages/components/request-row";
import { Button } from "@/components/ui/button";
import { useConversations } from "@/lib/hooks/use-conversations";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function MessagesPage() {
  const { t } = useTranslation();
  const conversations = useConversations();
  const [roomId, setRoomId] = useQueryState("room", { history: "push" });
  const accepted = conversations.filter((room) => room.accepted);
  const requests = conversations.filter((room) => !room.accepted);
  const current = accepted.find((room) => room.id === roomId);

  if (current)
    return (
      <>
        <h1>{t("messages")}</h1>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start rounded-full"
          onClick={() => setRoomId(null)}
        >
          {t("allChats")}
        </Button>
        <Conversation key={current.id} room={current} />
      </>
    );
  return (
    <>
      <h1>{t("messages")}</h1>
      {!conversations.length && (
        <>
          <p className="text-muted-foreground">{t("noMessages")}</p>
          <Button asChild variant="outline" className="self-start">
            <Link href="/match">{t("someoneLikeMe")}</Link>
          </Button>
        </>
      )}
      {requests.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2>
            {t("yourRequests")} · {requests.length}
          </h2>
          {requests.map((room) => (
            <RequestRow
              key={room.id}
              room={room}
              isSelected={room.id === roomId}
              onAccept={() => setRoomId(room.id)}
            />
          ))}
        </section>
      )}
      {accepted.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2>{t("allChats")}</h2>
          {accepted.map((room) => (
            <ConversationRow
              key={room.id}
              room={room}
              onOpen={() => setRoomId(room.id)}
            />
          ))}
        </section>
      )}
    </>
  );
}
