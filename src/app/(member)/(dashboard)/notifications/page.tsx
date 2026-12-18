"use client";
import {
  Heart,
  MessageCircle,
  MessagesSquare,
  Reply,
  UserRoundPlus,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { MessageKey } from "@/lib/locale";
import { useApp } from "@/lib/providers/member-provider";
import type { Notice } from "@/types/community";

function destination(n: Notice) {
  if (n.room) return `/messages?room=${encodeURIComponent(n.room)}`;
  if (n.section === "post") return `/posts/${n.thread}#${n.target}`;
  if (n.section === "letter") return `/letters#${n.thread}`;
  if (n.section === "win") return `/wins/${n.thread}#${n.target}`;
  return /comment|reply|reaction/i.test(n.kind) ? "/feed" : "/messages";
}
function event(n: Notice): [typeof Heart, MessageKey] | undefined {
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
export default function NotificationsPage() {
  const { t, act, notifications, ar } = useApp();
  const [onlyUnread, filter] = useState(false);
  const unread = notifications.filter((n) => !n.seen);
  const list = onlyUnread ? unread : notifications;
  return (
    <>
      <div className="between">
        <h1>{t("notifications")}</h1>
        {unread.length > 0 && (
          <button
            type="button"
            className="chip"
            onClick={() => act({ op: "read" })}
          >
            {t("markRead")}
          </button>
        )}
      </div>
      {notifications.length > 0 && (
        <div className="tabs row">
          <button
            type="button"
            aria-pressed={!onlyUnread}
            onClick={() => filter(false)}
          >
            {t("allNotices")}
          </button>
          <button
            type="button"
            aria-pressed={onlyUnread}
            onClick={() => filter(true)}
          >
            {t("unreadNotices")} · {unread.length}
          </button>
        </div>
      )}
      {!list.length && <p>{t("allRead")}</p>}
      <div>
        {list.map((n) => {
          const details = event(n);
          const Icon = details?.[0] ?? MessageCircle;
          return (
            <Link
              key={n.id}
              className="notice line"
              data-unread={!n.seen || undefined}
              href={destination(n)}
              prefetch={false}
              onNavigate={() => {
                if (!n.seen) void act({ op: "read", id: n.id });
              }}
            >
              <span className="notice-icon">
                <Icon size={19} />
              </span>
              <span className="notice-body">
                <span className="between">
                  <span>
                    {!n.seen && (
                      <strong className="unread">
                        <span className="sr-only">{t("unread")}</span>●{" "}
                      </strong>
                    )}
                    {n.name && (
                      <>
                        <bdi>{n.name}</bdi>{" "}
                      </>
                    )}
                    {details && n.name ? t(details[1]) : t.label(n.kind)}{" "}
                    {n.reaction}
                  </span>
                  <small>
                    {new Date(n.created).toLocaleString(ar ? "ar" : "en", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </small>
                </span>
                {n.preview && (
                  <span dir="auto" className="muted line-clamp-2">
                    {n.preview}
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
