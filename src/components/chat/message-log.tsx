"use client";
import { useLayoutEffect, useRef } from "react";
import MessageBubble from "@/components/chat/message-bubble";
import { useTranslation } from "@/lib/hooks/use-translation";
import { useViewerId } from "@/lib/hooks/use-viewer-id";
import type { Entry } from "@/types/community";

/** Expects newest first. Follows new messages unless the reader scrolled up. */
export default function MessageLog({ messages }: { messages: Entry[] }) {
  const { t } = useTranslation();
  const viewerId = useViewerId();
  const logRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);
  const latest = messages[0];

  useLayoutEffect(() => {
    const log = logRef.current;
    if (!log || !latest) return;
    if (isAtBottomRef.current || latest.uid === viewerId)
      log.scrollTop = log.scrollHeight;
  }, [latest, viewerId]);

  return (
    <div
      ref={logRef}
      role="log"
      aria-label={t("messages")}
      className="flex max-h-[clamp(220px,50dvh,620px)] flex-col gap-3 overflow-y-auto"
      onScroll={({ currentTarget: log }) => {
        isAtBottomRef.current =
          log.scrollHeight - log.scrollTop - log.clientHeight < 48;
      }}
    >
      {messages.length ? (
        messages
          .toReversed()
          .map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
      ) : (
        <p className="text-muted-foreground">{t("emptyChat")}</p>
      )}
    </div>
  );
}
