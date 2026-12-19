"use client";
import { useMemo, useState } from "react";
import CommentForm from "@/components/comments/comment-form";
import CommentThread from "@/components/comments/comment-thread";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useComments } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";
import type { Entry } from "@/types/community";

/** The comments under one post or shared win, with a form to add one. */
export default function Comments({ entryId }: { entryId: string }) {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch } = useComments(entryId, true);
  const [replyTo, setReplyTo] = useState<Entry | null>(null);

  const { threads, replies } = useMemo(() => {
    const comments = data ?? [];
    return {
      threads: comments.filter((comment) => !comment.parent),
      replies: Map.groupBy(comments, (comment) => comment.parent),
    };
  }, [data]);

  return (
    <section className="flex flex-col gap-5">
      <h2>
        {t("comments")}
        {data && ` · ${data.length}`}
      </h2>
      {isPending ? (
        <Skeleton className="h-32 rounded-2xl" aria-busy="true" />
      ) : isError ? (
        <Button type="button" variant="outline" onClick={() => refetch()}>
          {t("retry")}
        </Button>
      ) : (
        !threads.length && (
          <p className="text-muted-foreground">{t("firstReply")}</p>
        )
      )}
      {threads.map((comment) => (
        <CommentThread
          key={comment.id}
          comment={comment}
          replies={replies.get(comment.id) ?? []}
          onReply={setReplyTo}
        />
      ))}
      <CommentForm
        entryId={entryId}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
      />
    </section>
  );
}
