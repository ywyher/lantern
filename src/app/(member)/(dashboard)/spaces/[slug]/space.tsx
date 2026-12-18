"use client";
import { useState } from "react";
import { Composer } from "@/components/composer/composer";
import { Entries } from "@/components/entries/entries";
import { MessageLog } from "@/components/entries/message-log";
import { Follow } from "@/components/follow";
import { useEntries } from "@/lib/hooks/use-community";
import { useTabs } from "@/lib/hooks/use-tabs";
import { useApp } from "@/lib/providers/member-provider";
export function Space({ space, title }: { space: string; title: string }) {
  const { t } = useApp();
  const { tab, tabs } = useTabs("Posts", "Chat");
  const [count, setCount] = useState(30);
  const items = useEntries(tab === "Chat" ? "chat" : "space", space, count);
  const chat = items.filter((i) => i.kind === "chat" && i.space === space);
  return (
    <>
      <div className="between">
        <h1>{t.label(title)}</h1>
        <Follow space={space} />
      </div>
      {tabs}
      {tab === "Chat" ? (
        <>
          {chat.length >= count && (
            <button type="button" onClick={() => setCount((n) => n + 30)}>
              {t("olderMessages")}
            </button>
          )}
          <MessageLog key={space} items={chat} />
          <Composer op="chat" space={space} />
        </>
      ) : (
        <>
          <Composer op="post" space={space} />
          <Entries
            list={items.filter((i) => i.kind === "post" && i.space === space)}
          />
        </>
      )}
    </>
  );
}
