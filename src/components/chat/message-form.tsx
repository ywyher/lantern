"use client";
import { useRef, useState } from "react";
import Crisis from "@/components/crisis";
import PeerNote from "@/components/peer-note";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/lib/hooks/use-translation";

/** Clears at once and restores the text if sending fails. */
export default function MessageForm({
  onSend,
}: {
  onSend: (body: string) => Promise<boolean>;
}) {
  const { t } = useTranslation();
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const [body, setBody] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setBody("");
    editorRef.current?.focus();
    if (!(await onSend(body)))
      setBody((current) => (current ? `${body}\n${current}` : body));
  }
  return (
    <form
      aria-label={t("messagePrompt")}
      className="flex flex-col gap-3 rounded-2xl border bg-card p-4"
      onSubmit={handleSubmit}
    >
      <Textarea
        ref={editorRef}
        dir="auto"
        className="min-h-12"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          // Enter also confirms a word while composing, for example in Arabic.
          const isComposing =
            e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229;
          if (e.key !== "Enter" || e.shiftKey || isComposing) return;
          e.preventDefault();
          if (!e.repeat) e.currentTarget.form?.requestSubmit();
        }}
        aria-label={t("messagePrompt")}
        placeholder={t("messagePrompt")}
        maxLength={2000}
      />
      <Crisis text={body} />
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground pointer-coarse:hidden">
          {t("sendHint")}
        </span>
        <Button type="submit" className="ms-auto" disabled={!body.trim()}>
          {t("send")}
        </Button>
      </div>
      <PeerNote />
    </form>
  );
}
