import { LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { By } from "@/components/avatar";
import { Composer } from "@/components/composer/composer";
import { Crisis } from "@/components/crisis";
import { Textarea } from "@/components/ui/textarea";
import { slug, spaces } from "@/lib/community";
import { useComments, useDirectory } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
import type { Entry } from "@/types/community";
import { EntryActions } from "./actions";
import { Media } from "./media";
export function EntryCard({
  item: c,
  discussion = false,
  reply,
}: {
  item: Entry;
  discussion?: boolean;
  reply?: (c: Entry) => void;
}) {
  const { t, ar, act } = useApp();
  const { people } = useDirectory();

  const chat = c.kind === "chat" || c.kind === "dm",
    comment = c.kind === "comment";
  const [open, expand] = useState(discussion),
    [target, respond] = useState<Entry>(),
    [edit, editing] = useState(false),
    [draft, change] = useState(c.body);
  const {
    data: comments = [],
    isPending,
    isError,
    refetch,
  } = useComments(c.id, open && c.shared);
  const [highlight, setHighlight] = useState(false);
  useEffect(() => {
    if (window.location.hash !== `#${c.id}`) return;
    setHighlight(true);
    document.getElementById(c.id)?.scrollIntoView({ block: "center" });
  }, [c.id]);
  const replies = new Map<string, Entry[]>();
  for (const item of comments) {
    if (!item.parent) continue;
    const group = replies.get(item.parent) ?? [];
    group.push(item);
    replies.set(item.parent, group);
  }
  const name = people.find((p) => p.id === target?.uid)?.name;
  const id = c.id;
  return (
    <article
      id={c.id}
      data-highlight={highlight || undefined}
      className={chat ? "message" : comment ? "comment" : "entry"}
    >
      <div className="between">
        <By id={c.anon ? null : c.uid} />
        <small>
          {c.space && (
            <Link href={`/spaces/${c.space}`}>
              {t.label(spaces.find((s) => slug(s) === c.space) || "")}
            </Link>
          )}
          {c.space && " · "}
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
          <Textarea
            aria-label={t("edit")}
            dir="auto"
            maxLength={c.kind === "win" ? 300 : 8000}
            value={draft}
            onChange={(e) => change(e.target.value)}
          />
          <Crisis text={draft} />
          <button
            type="button"
            disabled={!draft.trim() || draft === c.body}
            className="primary"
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
        c.body && <p dir="auto">{c.body}</p>
      )}
      {c.day && (
        <small>
          <time dateTime={c.day}>
            {new Date(`${c.day.slice(0, 10)}T12:00:00`).toLocaleDateString(
              ar ? "ar" : "en",
              { dateStyle: "medium" },
            )}
          </time>
        </small>
      )}
      {c.note && <p dir="auto">{c.note}</p>}
      {c.source && <Media source={c.source} alt={c.alt} />}
      <EntryActions
        item={c}
        discussion={discussion}
        count={open && !isPending ? comments.length : c.replies}
        onToggle={() => expand(!open)}
        onEdit={() => {
          change(c.body);
          editing(true);
        }}
        reply={reply}
      />
      {open && c.shared && (
        <div className="stack">
          {discussion && (
            <h2>
              {t("comments")} · {isPending ? c.replies : comments.length}
            </h2>
          )}
          {isPending ? (
            <div className="skeleton" aria-busy="true" />
          ) : isError ? (
            <button type="button" onClick={() => refetch()}>
              {t("retry")}
            </button>
          ) : !comments.length ? (
            <p className="muted">{t("firstReply")}</p>
          ) : null}
          {comments
            .filter((c) => !c.parent)
            .map((c) => (
              <CommentThread
                key={c.id}
                expanded={discussion}
                comment={c}
                replies={replies.get(c.id) ?? []}
                reply={respond}
              />
            ))}
          {target && (
            <button type="button" onClick={() => respond(undefined)}>
              @{name} · {t("cancel")}
            </button>
          )}
          <Composer
            op="comment"
            id={id}
            parent={target?.id}
            mention={target?.parent ? name : undefined}
            done={() => respond(undefined)}
          />
        </div>
      )}
    </article>
  );
}
function CommentThread({
  comment,
  expanded,
  replies,
  reply,
}: {
  comment: Entry;
  expanded: boolean;
  replies: Entry[];
  reply: (c: Entry) => void;
}) {
  const [open, setOpen] = useState(expanded),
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
