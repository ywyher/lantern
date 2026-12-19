"use client";
import UserLink from "@/components/user/user-link";
import { useTranslation } from "@/lib/hooks/use-translation";
import { formatDateTime } from "@/lib/utils/date";

type EntryHeaderProps = {
  uid: string | null;
  created: string;
  pfpClassName?: string;
  /** Shown before the time, such as a link to the space. */
  children?: React.ReactNode;
};

export default function EntryHeader({
  uid,
  created,
  pfpClassName,
  children,
}: EntryHeaderProps) {
  const { locale } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <UserLink id={uid} pfpClassName={pfpClassName} />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {children}
        <time dateTime={new Date(created).toISOString()}>
          {formatDateTime(created, locale)}
        </time>
      </div>
    </div>
  );
}
