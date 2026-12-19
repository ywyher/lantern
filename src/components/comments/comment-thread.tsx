"use client";
import { useState } from "react";
import CommentCard from "@/components/comments/comment-card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";
import type { Entry } from "@/types/community";

export default function CommentThread({
  comment,
  replies,
  onReply,
}: {
  comment: Entry;
  replies: Entry[];
  onReply: (comment: Entry) => void;
}) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="flex flex-col gap-3">
      <CommentCard comment={comment} onReply={onReply} />
      {replies.length > 0 && (
        <div className="ms-4 flex flex-col gap-3 border-s ps-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? t("hideReplies") : t("showReplies")} ({replies.length})
          </Button>
          {isOpen &&
            replies.map((reply) => (
              <CommentCard key={reply.id} comment={reply} onReply={onReply} />
            ))}
        </div>
      )}
    </div>
  );
}
