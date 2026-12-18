"use client";
import { Flag, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/confirm-button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/providers/member-provider";
import type { Entry } from "@/types/community";
export function EntryActions({
  item: c,
  count,
  discussion,

  onToggle,
  onEdit,
  reply,
}: {
  item: Entry;
  count: number;
  discussion: boolean;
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
            aria-label={`${t(i ? "hugReaction" : "heartReaction")} · ${i ? c.hugs : c.hearts}`}
            aria-pressed={c.mine === body}
            onClick={() => act({ op: "react", id, body })}
          >
            {body} {i ? c.hugs : c.hearts}
          </button>
        ))}
      {c.kind === "post" && !discussion && (
        <Link prefetch={false} href={`/posts/${id}`}>
          <MessageCircle size={16} />
          {t("comments")} {count}
        </Link>
      )}
      {!discussion && c.shared && c.kind === "win" && (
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
      {own &&
        (c.kind === "win" || c.kind === "letter") &&
        (c.shared ? (
          <button
            type="button"
            onClick={() => act({ op: "share", id, shared: false })}
          >
            {t("makePrivate")}
          </button>
        ) : (
          <ConfirmButton
            label={t("share")}
            question={t("shareConfirm")}
            onAccept={() => act({ op: "share", id, shared: true })}
          />
        ))}
      {own ? (
        <>
          {!chat && (
            <button type="button" onClick={onEdit}>
              {t("edit")}
            </button>
          )}
          <ConfirmButton
            label={t("delete")}
            question={t("deleteConfirm")}
            onAccept={() => act({ op: "remove", id })}
          />
        </>
      ) : (
        <ReportButton id={id} />
      )}
    </div>
  );
}
function ReportButton({ id }: { id: string }) {
  const { act, t } = useApp();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" aria-label={t("report")}>
          <Flag size={15} />
        </button>
      </DialogTrigger>
      <DialogContent className="lantern-dialog" showCloseButton={false}>
        <DialogTitle>{t("report")}</DialogTitle>
        <DialogDescription>{t("reportPrompt")}</DialogDescription>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            if (await act({ op: "report", id, body })) {
              setBody("");
              setOpen(false);
              toast.success(t("reportSent"));
            }
            setBusy(false);
          }}
        >
          <Textarea
            dir="auto"
            aria-label={t("reportPrompt")}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={8000}
            required
          />
          <div className="row justify-end">
            <DialogClose asChild>
              <button type="button">{t("cancel")}</button>
            </DialogClose>
            <button
              className="primary"
              disabled={busy || !body.trim()}
              type="submit"
            >
              {t("send")}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
