"use client";
import { useState } from "react";
import NoticeRow from "@/app/(member)/(dashboard)/notifications/components/notice-row";
import TabBar from "@/components/tab-bar";
import { Button } from "@/components/ui/button";
import { markNotificationsRead } from "@/lib/actions/account";
import { useAccount } from "@/lib/hooks/use-account";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { accountQueries } from "@/lib/queries/account";

export default function NotificationsPage() {
  const { t } = useTranslation();
  const { notifications } = useAccount();
  const [tab, setTab] = useState<"all" | "unread">("all");
  const markRead = useAction(markNotificationsRead, {
    refresh: [accountQueries._def],
  });
  const unread = notifications.filter((notice) => !notice.seen);
  const list = tab === "unread" ? unread : notifications;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{t("notifications")}</h1>
        {unread.length > 0 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={markRead.isPending}
            onClick={() => markRead.run(undefined)}
          >
            {t("markRead")}
          </Button>
        )}
      </div>
      {notifications.length > 0 && (
        <TabBar
          label={t("notifications")}
          tabs={[
            { value: "all", label: t("allNotices") },
            {
              value: "unread",
              label: `${t("unreadNotices")} · ${unread.length}`,
            },
          ]}
          value={tab}
          onChange={setTab}
        />
      )}
      {!list.length && <p>{t("allRead")}</p>}
      <div className="flex flex-col gap-2">
        {list.map((notice) => (
          <NoticeRow
            key={notice.id}
            notice={notice}
            onRead={() => markRead.run(notice.id)}
          />
        ))}
      </div>
    </>
  );
}
