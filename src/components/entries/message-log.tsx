import { useLayoutEffect, useRef } from "react";
import { useApp } from "@/lib/providers/member-provider";
import type { Entry } from "@/types/community";
import { Entries } from "./entries";

export function MessageLog({ items }: { items: Entry[] }) {
  const { me, t } = useApp();
  const log = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const latest = items[0];
  const previous = useRef<string | undefined>(undefined);
  useLayoutEffect(() => {
    const node = log.current;
    if (!node || !latest || latest.id === previous.current) return;
    previous.current = latest.id;
    if (atBottom.current || latest.uid === me.id)
      node.scrollTop = node.scrollHeight;
  }, [latest, me.id]);
  return (
    <div
      className="message-log"
      role="log"
      aria-label={t("messages")}
      ref={log}
      onScroll={({ currentTarget: node }) => {
        atBottom.current =
          node.scrollHeight - node.scrollTop - node.clientHeight < 48;
      }}
    >
      {items.length ? (
        <Entries list={items.toReversed()} />
      ) : (
        <p className="muted">{t("emptyChat")}</p>
      )}
    </div>
  );
}
