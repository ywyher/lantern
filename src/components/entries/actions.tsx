"use client";
import { Flag, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/lib/providers/member-provider";
import type { Entry } from "@/types/community";
export function EntryActions({
  item: c,
  count,

  onToggle,
  onEdit,
  reply,
}: {
  item: Entry;
  count: number;
  onToggle: () => void;
  onEdit: () => void;
  reply?: (entry: Entry) => void;
}) {
  const { me, t, act } = useApp();
  const own = c.uid === me.id,
    chat = c.kind === "chat" || c.kind === "dm",
    comment = c.kind === "comment";
  const id = c.id;
  return (
    <div className="row actions">
      {!chat &&
        c.shared &&
        (["❤️", "🤗"] as const).map((body, i) => (
          <button
            className="chip"
            key={body}
            type="button"
            aria-pressed={c.mine === body}
            onClick={() => act({ op: "react", id, body })}
          >
            {body} {i ? c.hugs : c.hearts}
          </button>
        ))}
      {c.shared && (c.kind === "post" || c.kind === "win") && (
        <button type="button" onClick={onToggle}>
          <MessageCircle size={16} />
          {t("comments")} {count}
        </button>
      )}
      {comment && (
        <button type="button" onClick={() => reply?.(c)}>
          {t("reply")}
        </button>
      )}
      {own && (c.kind === "win" || c.kind === "letter") && (
        <button
          type="button"
          onClick={() => {
            if (c.shared || confirm(t("shareConfirm")))
              act({ op: "share", id, shared: !c.shared });
          }}
        >
          {c.shared ? t("makePrivate") : t("share")}
        </button>
      )}
      {own ? (
        <>
          {!chat && (
            <button type="button" onClick={onEdit}>
              {t("edit")}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (confirm(t("deleteConfirm"))) act({ op: "remove", id });
            }}
          >
            {t("delete")}
          </button>
        </>
      ) : (
        <button
          type="button"
          aria-label={t("report")}
          onClick={() => {
            const body = prompt(t("reportPrompt"));
            if (body)
              act({ op: "report", id, body }).then(
                (ok) => ok && toast.success(t("reportSent")),
              );
          }}
        >
          <Flag size={15} />
        </button>
      )}
    </div>
  );
}
