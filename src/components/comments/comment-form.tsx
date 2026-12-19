"use client";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AttachmentPicker from "@/components/attachments/attachment-picker";
import AttachmentPreview from "@/components/attachments/attachment-preview";
import Crisis from "@/components/crisis";
import PeerNote from "@/components/peer-note";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createComment } from "@/lib/actions/comments";
import { useAction } from "@/lib/hooks/use-action";
import { useAttachment } from "@/lib/hooks/use-attachment";
import { useDirectory } from "@/lib/hooks/use-directory";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";
import type { Entry } from "@/types/community";

type CommentFormProps = {
  entryId: string;
  replyTo: Entry | null;
  onCancelReply: () => void;
};

export default function CommentForm({
  entryId,
  replyTo,
  onCancelReply,
}: CommentFormProps) {
  const { t } = useTranslation();
  const { people } = useDirectory();
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const [body, setBody] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const attachment = useAttachment();
  const comment = useAction(createComment, { refresh: [entryQueries._def] });

  const isEmpty = !body.trim() && !attachment.hasAttachment;
  const replyName = people.find((person) => person.id === replyTo?.uid)?.name;
  // Replies to a reply join the same thread, so a mention shows who is meant.
  const mention = replyTo?.parent && replyName ? `@${replyName} ` : "";

  useEffect(() => {
    if (replyTo) editorRef.current?.focus();
  }, [replyTo]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting || isEmpty) return;
    setIsSubmitting(true);
    try {
      const media = await attachment.prepare();
      if (!media) return;
      const isPosted = await comment.run({
        id: entryId,
        parent: replyTo?.id,
        body: mention + body,
        ...media,
      });
      if (!isPosted) return;
      setBody("");
      attachment.clear();
      onCancelReply();
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <form
      aria-label={t("replyPrompt")}
      aria-busy={isSubmitting}
      className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5"
      onSubmit={handleSubmit}
    >
      {replyTo && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="self-start"
          onClick={onCancelReply}
        >
          @{replyName ?? t("anonymous")} · {t("cancel")}
          <X />
        </Button>
      )}
      <Textarea
        ref={editorRef}
        dir="auto"
        disabled={isSubmitting}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onPaste={(e) => {
          const image = e.clipboardData.files[0];
          if (!image?.type.startsWith("image/")) return;
          e.preventDefault();
          if (!attachment.hasAttachment) attachment.selectFile(image);
        }}
        aria-label={t("replyPrompt")}
        placeholder={t("replyPrompt")}
        maxLength={8000 - mention.length}
      />
      <Crisis text={body} />
      <AttachmentPreview attachment={attachment} disabled={isSubmitting} />
      <div className="flex flex-wrap items-center gap-2">
        <AttachmentPicker attachment={attachment} disabled={isSubmitting} />
        <Button
          type="submit"
          className="ms-auto"
          disabled={isSubmitting || isEmpty}
        >
          {t("reply")}
        </Button>
      </div>
      <PeerNote />
    </form>
  );
}
