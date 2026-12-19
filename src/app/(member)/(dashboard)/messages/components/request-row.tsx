"use client";
import { Button } from "@/components/ui/button";
import UserLink from "@/components/user/user-link";
import { acceptRequest, closeConversation } from "@/lib/actions/messages";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { messageQueries } from "@/lib/queries/messages";
import { cn } from "@/lib/utils";
import { otherMember } from "@/lib/utils/conversation";
import type { Room } from "@/types/community";

type RequestRowProps = {
  room: Room;
  isSelected: boolean;
  onAccept: () => void;
};

export default function RequestRow({
  room,
  isSelected,
  onAccept,
}: RequestRowProps) {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  const refresh = [messageQueries._def];
  const accept = useAction(acceptRequest, { refresh });
  const decline = useAction(closeConversation, { refresh });
  const isBusy = accept.isPending || decline.isPending;
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-b pb-4",
        isSelected && "rounded-lg border-0 bg-secondary p-3",
      )}
    >
      <UserLink id={otherMember(room, viewerId)} />
      {room.sender === viewerId ? (
        <span className="text-sm text-muted-foreground">{t("pending")}</span>
      ) : (
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={async () => {
              if (await accept.run(room.id)) onAccept();
            }}
          >
            {t("accept")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isBusy}
            onClick={() => decline.run(room.id)}
          >
            {t("decline")}
          </Button>
        </div>
      )}
    </div>
  );
}
