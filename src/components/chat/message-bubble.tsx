"use client";
import DeleteEntry from "@/components/entry/delete-entry";
import EntryHeader from "@/components/entry/entry-header";
import EntryText from "@/components/entry/entry-text";
import ReportEntry from "@/components/entry/report-entry";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import { cn } from "@/lib/utils";
import type { Entry } from "@/types/community";

export default function MessageBubble({ message }: { message: Entry }) {
  const isOwner = message.uid === useViewerId();
  return (
    <article
      id={message.id}
      className={cn(
        "flex w-fit min-w-56 max-w-[85%] flex-col gap-1 rounded-2xl border px-4 py-3",
        isOwner ? "self-end bg-secondary" : "self-start bg-card",
      )}
    >
      <EntryHeader
        uid={message.uid}
        created={message.created}
        pfpClassName="size-6"
      />
      <EntryText>{message.body}</EntryText>
      <div className="flex justify-end">
        {isOwner ? (
          <DeleteEntry id={message.id} />
        ) : (
          <ReportEntry id={message.id} />
        )}
      </div>
    </article>
  );
}
