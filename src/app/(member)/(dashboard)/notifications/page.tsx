"use client";
import Link from "next/link";
import { useApp } from "@/lib/providers/member-provider";
import type { Notice } from "@/types/community";

function destination(n: Notice) {
  if (n.room) return `/messages?room=${encodeURIComponent(n.room)}`;
  if (n.section === "post") return `/posts/${n.thread}#${n.target}`;
  if (n.section === "letter") return `/letters#${n.thread}`;
  if (n.section === "win") return `/feed#${n.thread}`;
  return /comment|reply|reaction/i.test(n.kind) ? "/feed" : "/messages";
}
export default function NotificationsPage() {
  const { t, act, notifications, ar } = useApp();
  return (
    <>
      <div className="between">
        <h1>{t("notifications")}</h1>
        {notifications.some((n) => !n.seen) && (
          <button
            type="button"
            className="chip"
            onClick={() => act({ op: "read" })}
          >
            {t("markRead")}
          </button>
        )}
      </div>
      {!notifications.length && <p>{t("allRead")}</p>}
      {notifications.map((n) => (
        <Link
          key={n.id}
          className="notice line"
          href={destination(n)}
          prefetch={false}
          onClick={() => {
            if (!n.seen) void act({ op: "read", id: n.id });
          }}
        >
          <span className="between">
            <span>
              {!n.seen && (
                <strong className="unread">
                  <span className="sr-only">{t("unread")}</span>●{" "}
                </strong>
              )}
              {n.name && (
                <>
                  <bdi>{n.name}</bdi> ·{" "}
                </>
              )}
              {t.label(n.kind)} {n.reaction}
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
        </Link>
      ))}
    </>
  );
}
