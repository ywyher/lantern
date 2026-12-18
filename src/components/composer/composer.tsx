"use client";
import { ImagePlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Note } from "@/components/brand";
import { Crisis } from "@/components/crisis";
import type { Command, Gif } from "@/lib/commands";
import { slug, spaces } from "@/lib/community";
import { useFileUpload } from "@/lib/hooks/use-file-upload";
import { useApp } from "@/lib/providers/member-provider";
import type { Entry } from "@/types/community";
import { Attachments } from "./attachments";
import { JournalFields } from "./journal-fields";
import { LetterPrompts } from "./letter-prompts";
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
    [shared, share] = useState(false),
    [anon, hide] = useState(true);
  const [file, choose] = useState<File>(),
    [gif, select] = useState<Gif>(),
    [picker, open] = useState(false),
    [busy, wait] = useState(false);
  const { handleUpload } = useFileUpload();
  const chat = op === "chat" || op === "dm",
    letter = op === "letter",
    win = op === "win",
    comment = op === "comment";
  const prompt = chat
    ? t("messagePrompt")
    : win
      ? t("winPrompt")
      : letter
        ? t("letterPrompt")
        : comment
          ? t("replyPrompt")
          : t("postPrompt");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form);
    wait(true);
    try {
      const upload = file ? await handleUpload({ file }) : null;
      if (file && !upload?.name) {
        toast.error(t("invalidImage"));
        return;
      }
      const media = {
        key: upload?.name || undefined,
        alt: String(data.get("alt") || ""),
      };
      function submission(): Command {
        switch (op) {
          case "comment":
            return { op, body, id: id || "", parent, gif, ...media };
          case "post":
            return { op, body, space: tag || undefined, ...media };
          case "dm":
            return { op, body, id: id || "" };
          case "chat":
            return { op, body, space: space || "" };
          case "letter":
            return { op, body, shared, anon };
          case "win":
            return {
              op,
              body,
              shared,
              date: String(data.get("day") || "") || undefined,
              note: String(data.get("note") || ""),
            };
        }
      }
      if (await act(submission())) {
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
  }
  return (
    <form className={`composer stack ${op}`} onSubmit={submit}>
      {letter && <LetterPrompts onSelect={(s) => set(`${s},\n${body}`)} />}
      <textarea
        dir="auto"
        value={body}
        onChange={(e) => set(e.target.value)}
        aria-label={prompt}
        placeholder={prompt}
        maxLength={chat ? 2000 : win ? 300 : 8000}
      />
      <Crisis text={body} />
      {(letter || win) && (
        <JournalFields {...{ win, shared, share, anon, hide }} />
      )}
      <Attachments {...{ file, gif, choose, select, picker, open }} />
      <div className="between">
        <div className="row">
          {op === "post" && !space && (
            <select
              aria-label={t("spaces")}
              value={tag}
              onChange={(e) => tagged(e.target.value)}
            >
              <option value="">{t("chooseSpace")}</option>
              {spaces.map((s) => (
                <option value={slug(s)} key={s}>
                  {t.label(s)}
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
                aria-label={t("image")}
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
              ? t("send")
              : win || letter
                ? shared
                  ? t("share")
                  : t("save")
                : comment
                  ? t("reply")
                  : t("post")}
        </button>
      </div>
      {!letter && !win && <Note ar={ar} />}
    </form>
  );
}
