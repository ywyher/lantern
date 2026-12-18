import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import { By } from "@/components/avatar";
import { Composer } from "@/components/composer/composer";
import { Crisis } from "@/components/crisis";
import { slug, spaces } from "@/lib/community";
import { useComments, useDirectory } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
import type { Entry } from "@/types/community";
import { EntryActions } from "./actions";
import { Media } from "./media";
export function EntryCard({
  item: c,
  reply,
}: {
  item: Entry;
  reply?: (c: Entry) => void;
}) {
  const { t, ar, act } = useApp();
  const { people } = useDirectory();

  const chat = c.kind === "chat" || c.kind === "dm",
    comment = c.kind === "comment";
  const [open, expand] = useState(false),
    [target, respond] = useState<Entry>(),
    [edit, editing] = useState(false),
    [draft, change] = useState(c.body);
  const { data: comments = [] } = useComments(c.id, open && c.shared);
  const name = people.find((p) => p.id === target?.uid)?.name;
  const id = c.id;
  return (
    <article className={chat ? "message" : comment ? "comment" : "entry"}>
      <div className="between">
        <By id={c.anon ? null : c.uid} />
        <small>
          {c.space && (
            <a href={`/spaces/${c.space}`}>
              {t.label(spaces.find((s) => slug(s) === c.space) || "")}
            </a>
          )}{" "}
          ·{" "}
          {new Date(c.created).toLocaleString(ar ? "ar" : "en", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </small>
      </div>
      {!c.shared && (
        <small className="row">
          <LockKeyhole size={14} />
          {t("private")}
        </small>
      )}
      {edit ? (
        <div className="stack">
          <textarea value={draft} onChange={(e) => change(e.target.value)} />
          <Crisis text={draft} />
          <button
            type="button"
            onClick={async () => {
              if (await act({ op: "edit", id, body: draft })) editing(false);
            }}
          >
            {t("save")}
          </button>
          <button type="button" onClick={() => editing(false)}>
            {t("cancel")}
          </button>
        </div>
      ) : (
        <p dir="auto">{c.body}</p>
      )}
      {c.day && <small>{c.day}</small>}
      {c.note && <p dir="auto">{c.note}</p>}
      {c.source && <Media source={c.source} alt={c.alt} />}
      <EntryActions
        item={c}
        count={open ? comments.length : c.replies}
        onToggle={() => expand(!open)}
        onEdit={() => editing(true)}
        reply={reply}
      />
      {open && c.shared && (
        <div className="stack">
          {comments
            .filter((c) => !c.parent)
            .map((c) => (
              <CommentThread
                key={c.id}
                comment={c}
                replies={comments.filter((r) => r.parent === c.id)}
                reply={respond}
              />
            ))}
          {target && (
            <button type="button" onClick={() => respond(undefined)}>
              @{name} · {t("cancel")}
            </button>
          )}
          <Composer
            key={target?.id || "new"}
            op="comment"
            id={id}
            parent={target?.id}
            initial={target?.parent ? `@${name} ` : ""}
            done={() => respond(undefined)}
          />
        </div>
      )}
    </article>
  );
}
function CommentThread({
  comment,
  replies,
  reply,
}: {
  comment: Entry;
  replies: Entry[];
  reply: (c: Entry) => void;
}) {
  const [open, setOpen] = useState(false),
    { t } = useApp();
  return (
    <div>
      <EntryCard item={comment} reply={reply} />
      {replies.length > 0 && (
        <div className="thread">
          <button type="button" onClick={() => setOpen(!open)}>
            {open ? t("hideReplies") : t("showReplies")} ({replies.length})
          </button>
          {open &&
            replies.map((r) => <EntryCard key={r.id} item={r} reply={reply} />)}
        </div>
      )}
    </div>
  );
}
export function Entries({ list }: { list: Entry[] }) {
  const { t } = useApp();
  return list.length ? (
    list.map((item) => <EntryCard key={item.id} item={item} />)
  ) : (
    <p className="muted empty">{t("emptyEntries")}</p>
  );
}
