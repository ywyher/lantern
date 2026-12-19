"use client";
import { useState } from "react";
import DeleteEntry from "@/components/entry/delete-entry";
import EditEntry from "@/components/entry/edit-entry";
import EntryHeader from "@/components/entry/entry-header";
import EntryText from "@/components/entry/entry-text";
import Media from "@/components/entry/media";
import Reactions from "@/components/entry/reactions";
import ReportEntry from "@/components/entry/report-entry";
import { Button } from "@/components/ui/button";
import { useHashHighlight } from "@/lib/hooks/use-hash-highlight";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import type { Entry } from "@/types/community";

export default function CommentCard({
  comment,
  onReply,
}: {
  comment: Entry;
  onReply: (comment: Entry) => void;
}) {
  const { t } = useTranslation();
  const isOwner = comment.uid === useViewerId();
  const isHighlighted = useHashHighlight(comment.id);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article
      id={comment.id}
      data-highlight={isHighlighted || undefined}
      className="flex scroll-mt-20 flex-col gap-2 rounded-lg py-2 data-highlight:bg-secondary data-highlight:px-3"
    >
      <EntryHeader
        uid={comment.uid}
        created={comment.created}
        pfpClassName="size-7"
      />
      {isEditing ? (
        <EditEntry
          id={comment.id}
          body={comment.body}
          onClose={() => setIsEditing(false)}
        />
      ) : (
        <EntryText>{comment.body}</EntryText>
      )}
      {comment.source && <Media source={comment.source} alt={comment.alt} />}
      <div className="flex flex-wrap items-center gap-2">
        <Reactions entry={comment} />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onReply(comment)}
        >
          {t("reply")}
        </Button>
        {isOwner ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              {t("edit")}
            </Button>
            <DeleteEntry id={comment.id} />
          </>
        ) : (
          <ReportEntry id={comment.id} />
        )}
      </div>
    </article>
  );
}
