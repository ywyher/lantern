"use client";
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
import { useHashHighlight } from "@/lib/hooks/use-hash-highlight";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import type { Entry } from "@/types/community";

export default function LetterCard({ letter }: { letter: Entry }) {
  const { t } = useTranslation();
  const isOwner = letter.uid === useViewerId();
  const isHighlighted = useHashHighlight(letter.id);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <article
      id={letter.id}
      data-highlight={isHighlighted || undefined}
      className="flex scroll-mt-20 flex-col gap-3 border-b pb-5 data-highlight:rounded-lg data-highlight:bg-secondary data-highlight:p-3"
    >
      {/* An anonymous letter stays unnamed, even in its author's own list. */}
      <EntryHeader
        uid={letter.anon ? null : letter.uid}
        created={letter.created}
      />
      {!letter.shared && <PrivateBadge />}
      {isEditing ? (
        <EditEntry
          id={letter.id}
          body={letter.body}
          onClose={() => setIsEditing(false)}
        />
      ) : (
        <EntryText className="font-display text-xl">{letter.body}</EntryText>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {letter.shared && <Reactions entry={letter} />}
        {isOwner ? (
          <>
            <ShareEntry id={letter.id} shared={letter.shared} />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing(true)}
            >
              {t("edit")}
            </Button>
            <DeleteEntry id={letter.id} />
          </>
        ) : (
          <ReportEntry id={letter.id} />
        )}
      </div>
    </article>
  );
}
