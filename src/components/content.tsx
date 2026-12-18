import { Flag, ImagePlus, LockKeyhole, MessageCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { type Command, slug, spaces } from "@/lib/community";
import { useFileUpload } from "@/lib/hooks/use-file-upload";
import type { Entry } from "@/types/community";
import { Note } from "./brand";
import { By, useApp } from "./context";
import { GifPicker } from "./gif-picker";
export function Crisis({ text }: { text: string }) {
  const { t } = useApp();
  return /suicid|kill myself|hurt myself|self[- ]?harm|end my life|want to die|انتحار|أنتحر|أؤذي نفسي|أريد الموت/i.test(
    text,
  ) ? (
    <aside className="support">
      {t("You don’t have to carry this alone.", "لست مضطرًا لتحمل هذا وحدك.")}{" "}
      <a href="/support" target="_blank" rel="noreferrer">
        {t("Find support", "اطلب الدعم")}
      </a>
    </aside>
  ) : null;
}
export function Composer({
  op,
  space,
  id,
  parent,
  initial = "",
  done,
}: {
  op: Entry["kind"];
  space?: string;
  id?: string;
  parent?: string;
  initial?: string;
  done?: () => void;
}) {
  const { act, t, ar, klipy } = useApp();
  const [body, set] = useState(initial),
    [tag, tagged] = useState(space || ""),
    [flag, share] = useState(false),
    [anon, hide] = useState(true);
  const [file, choose] = useState<File>(),
    [gif, select] = useState<Command["gif"]>(),
    [picker, open] = useState(false),
    [busy, wait] = useState(false);
  const { handleUpload } = useFileUpload();
  const chat = op === "chat" || op === "dm",
    letter = op === "letter",
    win = op === "win",
    comment = op === "comment";
  const prompt = chat
    ? t("Write a message", "اكتب رسالة")
    : win
      ? t("A small step I took today…", "خطوة صغيرة خطوتها اليوم…")
      : letter
        ? t(
            "Take your time. This is just for you.",
            "خذ وقتك. هذه المساحة لك وحدك.",
          )
        : comment
          ? t("Write a kind reply…", "اكتب ردًا لطيفًا…")
          : t("What’s on your mind?", "بماذا تفكر؟");
  return (
    <form
      className={`composer stack ${op}`}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget,
          data = new FormData(form);
        wait(true);
        try {
          const upload = file ? await handleUpload({ file }) : null;
          if (file && !upload?.name) {
            toast.error(
              t(
                "Choose a JPG, PNG or WebP under 5 MB.",
                "اختر صورة JPG أو PNG أو WebP أقل من ٥ ميغابايت.",
              ),
            );
            return;
          }
          if (
            await act({
              op,
              body,
              space: tag || undefined,
              id,
              parent,
              flag,
              anon,
              key: upload?.name || undefined,
              gif,
              date: String(data.get("day") || "") || undefined,
              note: String(data.get("note") || ""),
              alt: String(data.get("alt") || ""),
            })
          ) {
            form.reset();
            set("");
            choose(undefined);
            select(undefined);
            share(false);
            hide(true);
            open(false);
            done?.();
          }
        } finally {
          wait(false);
        }
      }}
    >
      {letter && (
        <div className="row">
          {[
            t("To myself, the day I found out", "إلى نفسي يوم عرفت"),
            t("To the person I haven’t told", "إلى من لم أخبره بعد"),
            t("To my body", "إلى جسدي"),
          ].map((s) => (
            <button
              type="button"
              className="chip"
              key={s}
              onClick={() => set(`${s},\n${body}`)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <textarea
        dir="auto"
        value={body}
        onChange={(e) => set(e.target.value)}
        aria-label={prompt}
        placeholder={prompt}
        maxLength={chat ? 2000 : win ? 300 : 8000}
      />
      <Crisis text={body} />
      {win && (
        <>
          <label>
            {t("Date (optional)", "التاريخ (اختياري)")}
            <input name="day" type="date" />
          </label>
          <input
            name="note"
            maxLength={300}
            placeholder={t("A short note (optional)", "ملاحظة قصيرة (اختياري)")}
            aria-label={t("Note", "ملاحظة")}
          />
        </>
      )}
      {(letter || win) && (
        <label className="row">
          <input
            type="checkbox"
            checked={flag}
            onChange={(e) => share(e.target.checked)}
          />
          {t("Share with members", "المشاركة مع الأعضاء")}
        </label>
      )}
      {letter && (
        <label className="row">
          <input
            type="checkbox"
            checked={anon}
            onChange={(e) => hide(e.target.checked)}
          />
          {t("Anonymous")}
        </label>
      )}
      {picker && (
        <GifPicker
          onGifClick={(g) => {
            select(g);
            open(false);
          }}
        />
      )}
      {(file || gif) && (
        <>
          <div className="row">
            {file?.name || "GIF"}
            <button
              type="button"
              onClick={() => {
                choose(undefined);
                select(undefined);
              }}
            >
              {t("Cancel")}
            </button>
          </div>
          <input
            name="alt"
            placeholder={t("Image description", "وصف الصورة")}
            aria-label={t("Image description", "وصف الصورة")}
            maxLength={150}
          />
        </>
      )}
      <div className="between">
        <div className="row">
          {op === "post" && !space && (
            <select
              aria-label={t("Spaces")}
              value={tag}
              onChange={(e) => tagged(e.target.value)}
            >
              <option value="">{t("Add a space", "اختر مساحة")}</option>
              {spaces.map((s) => (
                <option value={slug(s)} key={s}>
                  {t(s)}
                </option>
              ))}
            </select>
          )}
          {(op === "post" || comment) && !file && !gif && (
            <label className="attach">
              <ImagePlus size={21} />
              <input
                type="file"
                className="sr-only"
                aria-label={t("Image", "صورة")}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  open(false);
                }}
              />
            </label>
          )}
          {comment && klipy && !file && !gif && (
            <button type="button" onClick={() => open(!picker)}>
              GIF
            </button>
          )}
        </div>
        <button
          type="submit"
          className="primary"
          disabled={busy || (!body.trim() && !file && !gif)}
        >
          {busy
            ? "…"
            : chat
              ? t("Send")
              : win || letter
                ? flag
                  ? t("Share")
                  : t("Save")
                : comment
                  ? t("Reply")
                  : t("Post")}
        </button>
      </div>
      {!letter && !win && <Note ar={ar} />}
    </form>
  );
}
export function Media({ source, alt }: { source: string; alt?: string }) {
  const { t } = useApp(),
    [load, set] = useState(false);
  const gif = source.startsWith("https://");
  if (gif && !load)
    return (
      <button className="chip" type="button" onClick={() => set(true)}>
        {t("Load GIF from Klipy", "تحميل صورة من Klipy")}
      </button>
    );
  return (
    <Image
      unoptimized
      width={600}
      height={400}
      className="media"
      src={gif ? source : `/api/s3/presigned-url?key=${source}`}
      alt={alt || t("Shared image", "صورة مشتركة")}
    />
  );
}
export function EntryCard({
  item: c,
  reply,
}: {
  item: Entry;
  reply?: (c: Entry) => void;
}) {
  const { me, t, ar, act, items, people } = useApp();
  const own = c.uid === me.id,
    chat = c.kind === "chat" || c.kind === "dm",
    comment = c.kind === "comment";
  const [open, expand] = useState(false),
    [target, respond] = useState<Entry>(),
    [edit, editing] = useState(false),
    [draft, change] = useState(c.body);
  const comments = items
    .filter((i) => i.root === c.id && i.kind === "comment")
    .reverse();
  const name = people.find((p) => p.id === target?.uid)?.name;
  const id = c.id;
  return (
    <article className={chat ? "message" : comment ? "comment" : "entry"}>
      <div className="between">
        <By id={c.anon ? null : c.uid} />
        <small>
          {c.space && (
            <a href={`/spaces/${c.space}`}>
              {t(spaces.find((s) => slug(s) === c.space) || "")}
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
          {t("Private")}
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
            {t("Save")}
          </button>
          <button type="button" onClick={() => editing(false)}>
            {t("Cancel")}
          </button>
        </div>
      ) : (
        <p dir="auto">{c.body}</p>
      )}
      {c.day && <small>{c.day}</small>}
      {c.note && <p dir="auto">{c.note}</p>}
      {c.source && <Media source={c.source} alt={c.alt} />}
      <div className="row actions">
        {!chat &&
          c.shared &&
          ["❤️", "🤗"].map((body, i) => (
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
          <button type="button" onClick={() => expand(!open)}>
            <MessageCircle size={16} />
            {t("Comments")} {comments.length}
          </button>
        )}
        {comment && (
          <button type="button" onClick={() => reply?.(c)}>
            {t("Reply")}
          </button>
        )}
        {own && (c.kind === "win" || c.kind === "letter") && (
          <button
            type="button"
            onClick={() => {
              if (
                c.shared ||
                confirm(t("Share with all members?", "مشاركة مع جميع الأعضاء؟"))
              )
                act({ op: "share", id, flag: !c.shared });
            }}
          >
            {c.shared ? t("Make private") : t("Share")}
          </button>
        )}
        {own ? (
          <>
            {!chat && (
              <button type="button" onClick={() => editing(true)}>
                {t("Edit")}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (confirm(t("Delete permanently?", "حذف نهائي؟")))
                  act({ op: "remove", id });
              }}
            >
              {t("Delete")}
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-label={t("Report")}
            onClick={() => {
              const body = prompt(
                t(
                  "What should a moderator review?",
                  "ما الذي يجب أن يراجعه المشرف؟",
                ),
              );
              if (body)
                act({ op: "report", id, body }).then(
                  (ok) =>
                    ok && toast.success(t("Report sent", "تم إرسال البلاغ")),
                );
            }}
          >
            <Flag size={15} />
          </button>
        )}
      </div>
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
              @{name} · {t("Cancel")}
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
            {open
              ? t("Hide replies", "إخفاء الردود")
              : t("Show replies", "عرض الردود")}{" "}
            ({replies.length})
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
    <p className="muted empty">
      {t("It’s quiet here for now.", "المكان هادئ حاليًا.")}
    </p>
  );
}
