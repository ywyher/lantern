"use client";
import { useState } from "react";
import AttachmentPicker from "@/components/attachments/attachment-picker";
import AttachmentPreview from "@/components/attachments/attachment-preview";
import Crisis from "@/components/crisis";
import PeerNote from "@/components/peer-note";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createPost } from "@/lib/actions/posts";
import { slug, spaces } from "@/lib/community";
import { useAction } from "@/lib/hooks/use-action";
import { useAttachment } from "@/lib/hooks/use-attachment";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";

type PostFormProps = {
  /** Posts to this space. Without it, the member can choose one. */
  space?: string;
  onSuccess?: () => void;
};

export default function PostForm({ space, onSuccess }: PostFormProps) {
  const { t, dir } = useTranslation();
  const [body, setBody] = useState("");
  const [chosenSpace, setChosenSpace] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const attachment = useAttachment();
  const post = useAction(createPost, { refresh: [entryQueries._def] });
  const isEmpty = !body.trim() && !attachment.hasAttachment;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting || isEmpty) return;
    setIsSubmitting(true);
    try {
      const media = await attachment.prepare();
      if (!media) return;
      const isPosted = await post.run({
        body,
        space: space ?? (chosenSpace || undefined),
        ...media,
      });
      if (!isPosted) return;
      setBody("");
      setChosenSpace("");
      attachment.clear();
      onSuccess?.();
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <form
      aria-label={t("postPrompt")}
      aria-busy={isSubmitting}
      className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5"
      onSubmit={handleSubmit}
    >
      <Textarea
        dir="auto"
        className="min-h-24"
        disabled={isSubmitting}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onPaste={(e) => {
          const image = e.clipboardData.files[0];
          if (!image?.type.startsWith("image/")) return;
          e.preventDefault();
          if (!attachment.hasAttachment) attachment.selectFile(image);
        }}
        aria-label={t("postPrompt")}
        placeholder={t("postPrompt")}
        maxLength={8000}
      />
      <Crisis text={body} />
      <AttachmentPreview attachment={attachment} disabled={isSubmitting} />
      <div className="flex flex-wrap items-center gap-2">
        {!space && (
          <Select
            disabled={isSubmitting}
            dir={dir}
            value={chosenSpace}
            onValueChange={(value) =>
              setChosenSpace(value === "none" ? "" : value)
            }
          >
            <SelectTrigger aria-label={t("spaces")}>
              <SelectValue placeholder={t("chooseSpace")} />
            </SelectTrigger>
            <SelectContent position="popper" align="start">
              <SelectItem value="none">{t("noSpace")}</SelectItem>
              {spaces.map((name) => (
                <SelectItem key={name} value={slug(name)}>
                  {t.label(name)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <AttachmentPicker attachment={attachment} disabled={isSubmitting} />
        <Button
          type="submit"
          className="ms-auto"
          disabled={isSubmitting || isEmpty}
        >
          {t("post")}
        </Button>
      </div>
      <PeerNote />
    </form>
  );
}
