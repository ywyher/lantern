import {
  Heart,
  type LucideIcon,
  MessageCircle,
  MessagesSquare,
  Reply,
  UserRoundPlus,
} from "lucide-react";
import type { MessageKey } from "@/lib/locale";
import type { Notice } from "@/types/community";

export function noticeHref(n: Notice) {
  if (n.room) return `/messages?room=${encodeURIComponent(n.room)}`;
  if (n.section === "post") return `/posts/${n.thread}#${n.target}`;
  if (n.section === "letter") return `/letters#${n.thread}`;
  if (n.section === "win") return `/wins/${n.thread}#${n.target}`;
  return /comment|reply|reaction/i.test(n.kind) ? "/feed" : "/messages";
}
export function noticeEvent(n: Notice): [LucideIcon, MessageKey] | undefined {
  switch (n.kind) {
    case "New reaction":
      return [
        Heart,
        n.entryKind === "comment"
          ? "noticeReactComment"
          : n.section === "win"
            ? "noticeReactWin"
            : n.section === "letter"
              ? "noticeReactLetter"
              : "noticeReact",
      ];
    case "New comment":
      return [
        MessageCircle,
        n.section === "win" ? "noticeWin" : "noticeComment",
      ];
    case "New reply":
      return [Reply, "noticeReply"];
    case "New message":
      return [MessagesSquare, "noticeMessage"];
    case "Message request":
      return [UserRoundPlus, "noticeRequest"];
    case "Connection request":
      return [UserRoundPlus, "noticeConnect"];
    case "Connected":
      return [UserRoundPlus, "noticeConnected"];
    case "Friend request":
      return [UserRoundPlus, "noticeFriend"];
    case "New friend":
      return [UserRoundPlus, "noticeFriends"];
  }
}
