"use client";
import ConfirmButton from "@/components/confirm-button";
import { Button } from "@/components/ui/button";
import BlockUser from "@/components/user/block-user";
import UserLink from "@/components/user/user-link";
import {
  addFriend,
  closeConversation,
  muteConversation,
} from "@/lib/actions/messages";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { messageQueries } from "@/lib/queries/messages";
import { otherMember } from "@/lib/utils/conversation";
import type { Room } from "@/types/community";

export default function ConversationHeader({ room }: { room: Room }) {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  const other = otherMember(room, viewerId);
  const refresh = [messageQueries._def];
  const friend = useAction(addFriend, { refresh });
  const mute = useAction(muteConversation, { refresh });
  const leave = useAction(closeConversation, { refresh });
  const hasAsked = room.friend === viewerId;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
      <UserLink id={other} />
      <div className="flex flex-wrap items-center gap-1">
        {!room.friends && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={hasAsked || friend.isPending}
            onClick={() => friend.run(room.id)}
          >
            {hasAsked
              ? t("pending")
              : t.label(room.friend ? "Accept friendship" : "Add friend")}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={mute.isPending}
          onClick={() => mute.run({ id: room.id, muted: !room.muted })}
        >
          {t.label(room.muted ? "Unmute" : "Mute")}
        </Button>
        <BlockUser id={other} />
        <ConfirmButton
          label={t("leave")}
          question={t("leaveConfirm")}
          onConfirm={() => leave.run(room.id)}
        />
      </div>
    </div>
  );
}
