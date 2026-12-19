"use client";
import { Button } from "@/components/ui/button";
import UserLink from "@/components/user/user-link";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { otherMember } from "@/lib/utils/conversation";
import type { Room } from "@/types/community";

export default function ConversationRow({
  room,
  onOpen,
}: {
  room: Room;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  return (
    <div className="flex items-center justify-between gap-3 border-b pb-4">
      <UserLink id={otherMember(room, viewerId)} />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-full"
        onClick={onOpen}
      >
        {room.friends && `${t("friends")} · `}
        {t("chat")}
      </Button>
    </div>
  );
}
