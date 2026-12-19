"use client";
import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import DeleteEntry from "@/components/entry/delete-entry";
import EditEntry from "@/components/entry/edit-entry";
import EntryHeader from "@/components/entry/entry-header";
import EntryText from "@/components/entry/entry-text";
import PrivateBadge from "@/components/entry/private-badge";
import Reactions from "@/components/entry/reactions";
import ReportEntry from "@/components/entry/report-entry";
import ShareEntry from "@/components/entry/share-entry";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { formatDay } from "@/lib/utils/date";
import type { Entry } from "@/types/community";

export default function WinCard({
  win,
  showCommentsLink = true,
}: {
  win: Entry;
  showCommentsLink?: boolean;
}) {
  const { t, locale } = useTranslation();
  const isOwner = win.uid === useViewerId();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article
      id={win.id}
      className="flex flex-col gap-3 border-b pb-5 last:border-0 last:pb-0"
    >
      <EntryHeader uid={win.uid} created={win.created} />
      {!win.shared && <PrivateBadge />}
      {isEditing ? (
        <EditEntry
          id={win.id}
          body={win.body}
          maxLength={300}
          onClose={() => setIsEditing(false)}
        />
      ) : (
        <EntryText>{win.body}</EntryText>
      )}
      {win.day && (
        <time dateTime={win.day} className="text-sm text-muted-foreground">
          {formatDay(win.day, locale)}
        </time>
      )}
      <EntryText className="text-muted-foreground">{win.note}</EntryText>
      <div className="flex flex-wrap items-center gap-2">
        {win.shared && <Reactions entry={win} />}
        {win.shared && showCommentsLink && (
          <Button asChild variant="ghost" size="sm">
            <Link prefetch={false} href={`/wins/${win.id}`}>
              <MessageCircle />
              {t("comments")} {win.replies}
            </Link>
          </Button>
        )}
        {isOwner ? (
          <>
            <ShareEntry id={win.id} shared={win.shared} />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              {t("edit")}
            </Button>
            <DeleteEntry id={win.id} />
          </>
        ) : (
          <ReportEntry id={win.id} />
        )}
      </div>
    </article>
  );
}
