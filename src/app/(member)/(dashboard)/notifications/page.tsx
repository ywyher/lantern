"use client";
import { useApp } from "@/lib/providers/member-provider";
export default function NotificationsPage() {
  const { t, act, notifications } = useApp();
  return (
    <>
      <h1>{t("notifications")}</h1>
      <button
        type="button"
        className="chip"
        onClick={() => act({ op: "read" })}
      >
        {t("markRead")}
      </button>
      {!notifications.length && <p>{t("allRead")}</p>}
      {notifications.map((n) => (
        <a
          key={n.id}
          className="line"
          href={/comment|reply|reaction/i.test(n.kind) ? "/feed" : "/messages"}
        >
          {!n.seen && "● "}
          {t.label(n.kind)}
        </a>
      ))}
    </>
  );
}
