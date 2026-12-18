"use client";
import { format } from "date-fns";
import { ImagePlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Note } from "@/components/brand";
import { Crisis } from "@/components/crisis";
import { GifPicker } from "@/components/gif-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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
  mention,
  done,
}: {
  op: Entry["kind"];
  space?: string;
  id?: string;
  parent?: string;
  mention?: string;
  done?: () => void;
}) {
  const { act, t, ar, klipy } = useApp();
  const [day, selectDay] = useState<Date>();
  const [body, set] = useState(""),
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
  const supportsMedia = op === "post" || comment;
  const editor = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (parent) editor.current?.focus();
  }, [parent]);
  function attach(image?: File) {
    if (!image) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(image.type) ||
      image.size > 5242880
    ) {
      toast.error(t("invalidImage"));
      return;
    }
    choose(image);
    open(false);
  }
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
    if (busy || (!body.trim() && !file && !gif)) return;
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
            return {
              op,
              body: mention ? `@${mention} ${body}` : body,
              id: id || "",
              parent,
              gif,
              ...media,
            };
          case "post":
            return { op, body, gif, space: tag || undefined, ...media };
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
              date: day ? format(day, "yyyy-MM-dd") : undefined,
              note: String(data.get("note") || ""),
            };
        }
      }
      if (await act(submission())) {
        form.reset();
        selectDay(undefined);
        tagged(space || "");
        set("");
        choose(undefined);
        select(undefined);
        share(false);
        hide(true);
        open(false);
        if (chat) requestAnimationFrame(() => editor.current?.focus());
        done?.();
      }
    } finally {
      wait(false);
    }
  }
  return (
    <form className={`composer stack ${op}`} aria-busy={busy} onSubmit={submit}>
      {letter && <LetterPrompts onSelect={(s) => set(`${s},\n${body}`)} />}
      <Textarea
        ref={editor}
        disabled={busy}
        onKeyDown={(e) => {
          if (
            !chat ||
            e.key !== "Enter" ||
            e.shiftKey ||
            e.nativeEvent.isComposing ||
            e.nativeEvent.keyCode === 229
          )
            return;
          e.preventDefault();
          if (!e.repeat) e.currentTarget.form?.requestSubmit();
        }}
        onPaste={(e) => {
          const image = e.clipboardData.files[0];
          if (!supportsMedia || !image?.type.startsWith("image/")) return;
          e.preventDefault();
          if (!file && !gif) attach(image);
        }}
        dir="auto"
        value={body}
        onChange={(e) => set(e.target.value)}
        aria-label={prompt}
        placeholder={prompt}
        maxLength={
          chat ? 2000 : win ? 300 : 8000 - (mention ? mention.length + 2 : 0)
        }
      />
      <Crisis text={body} />
      {(letter || win) && (
        <JournalFields
          {...{ win, shared, share, anon, hide, day, selectDay }}
        />
      )}
      <Attachments {...{ file, gif, choose, select, busy }} />
      <div className="between">
        <div className="row">
          {chat && <small className="send-hint">{t("sendHint")}</small>}
          {op === "post" && !space && (
            <Select
              disabled={busy}
              dir={ar ? "rtl" : "ltr"}
              value={tag}
              onValueChange={(v) => tagged(v === "none" ? "" : v)}
            >
              <SelectTrigger aria-label={t("spaces")}>
                <SelectValue placeholder={t("chooseSpace")} />
              </SelectTrigger>
              <SelectContent position="popper" align="start">
                <SelectItem value="none">{t("noSpace")}</SelectItem>
                {spaces.map((s) => (
                  <SelectItem key={s} value={slug(s)}>
                    {t.label(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {supportsMedia && !file && !gif && (
            <label className="attach">
              <ImagePlus size={21} />
              <input
                type="file"
                disabled={busy}
                className="sr-only"
                aria-label={t("image")}
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  attach(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          )}
          {supportsMedia && klipy && !file && !gif && (
            <Popover open={picker} onOpenChange={open}>
              <PopoverTrigger asChild>
                <button className="gif-toggle" type="button" disabled={busy}>
                  GIF
                </button>
              </PopoverTrigger>
              <PopoverContent
                className="gif-panel"
                aria-label={t("searchGif")}
                side="top"
                sideOffset={10}
                collisionPadding={12}
                dir={ar ? "rtl" : "ltr"}
              >
                <GifPicker
                  onClose={() => open(false)}
                  onGifClick={(g) => {
                    select(g);
                    open(false);
                    requestAnimationFrame(() => editor.current?.focus());
                  }}
                />
              </PopoverContent>
            </Popover>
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
