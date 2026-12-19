"use client";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/lib/hooks/use-translation";
import { formatDateTime } from "@/lib/utils/date";
import { noticeEvent, noticeHref } from "@/lib/utils/notice";
import type { Notice } from "@/types/community";

export default function NoticeRow({
  notice,
  onRead,
}: {
  notice: Notice;
  onRead: () => void;
}) {
  const { t, locale } = useTranslation();
  const [Icon, message] = noticeEvent(notice) ?? [MessageCircle];
  return (
    <Link
      href={noticeHref(notice)}
      prefetch={false}
      data-unread={!notice.seen || undefined}
      className="flex gap-3 rounded-xl border border-transparent p-3 hover:bg-secondary data-unread:border-border data-unread:bg-card"
      onNavigate={() => {
        if (!notice.seen) onRead();
      }}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <Icon size={19} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex flex-wrap justify-between gap-x-4">
          <span>
            {!notice.seen && (
              <span className="text-primary">
                <span className="sr-only">{t("unread")}</span>●{" "}
              </span>
            )}
            {notice.name && (
              <>
                <bdi className="font-semibold">{notice.name}</bdi>{" "}
              </>
            )}
            {message && notice.name ? t(message) : t.label(notice.kind)}{" "}
            {notice.reaction}
          </span>
          <span className="text-sm text-muted-foreground">
            {formatDateTime(notice.created, locale)}
          </span>
        </span>
        {notice.preview && (
          <span dir="auto" className="line-clamp-2 text-muted-foreground">
            {notice.preview}
          </span>
        )}
      </span>
    </Link>
  );
}
