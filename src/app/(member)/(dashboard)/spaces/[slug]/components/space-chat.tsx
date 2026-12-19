"use client";
import { useState } from "react";
import MessageForm from "@/components/chat/message-form";
import MessageLog from "@/components/chat/message-log";
import { Button } from "@/components/ui/button";
import { sendChatMessage } from "@/lib/actions/chat";
import { useAction } from "@/lib/hooks/use-action";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";

const PAGE_SIZE = 30;

export default function SpaceChat({ space }: { space: string }) {
  const { t } = useTranslation();
  const [count, setCount] = useState(PAGE_SIZE);
  const messages = useEntries("chat", space, count);
  const send = useAction(sendChatMessage, { refresh: [entryQueries._def] });
  return (
    <>
      {messages.length >= count && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => setCount(count + PAGE_SIZE)}
        >
          {t("olderMessages")}
        </Button>
      )}
      <MessageLog messages={messages} />
      <MessageForm onSend={(body) => send.run({ space, body })} />
    </>
  );
}
