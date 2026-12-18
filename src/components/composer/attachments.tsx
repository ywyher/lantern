"use client";
import { GifPicker } from "@/components/gif-picker";
import type { Gif } from "@/lib/commands";
import { useApp } from "@/lib/providers/member-provider";
export function Attachments({
  file,
  gif,
  choose,
  select,
  picker,
  open,
}: {
  file?: File;
  gif?: Gif;
  choose: (file?: File) => void;
  select: (gif?: Gif) => void;
  picker: boolean;
  open: (open: boolean) => void;
}) {
  const { t } = useApp();
  return (
    <>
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
              {t("cancel")}
            </button>
          </div>
          <input
            name="alt"
            placeholder={t("imageDescription")}
            aria-label={t("imageDescription")}
            maxLength={150}
          />
        </>
      )}
    </>
  );
}
