"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GifPicker } from "@/components/gif-picker";
import { Input } from "@/components/ui/input";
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
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    if (!file) {
      setPreview(undefined);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const src = gif?.url || preview;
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
            {src && (
              <Image
                unoptimized
                className="attachment-preview"
                width={200}
                height={140}
                src={src}
                alt={t("preview")}
                onError={() => {
                  choose(undefined);
                  select(undefined);
                  toast.error(t("invalidImage"));
                }}
              />
            )}
            <button
              type="button"
              onClick={() => {
                choose(undefined);
                select(undefined);
              }}
            >
              {t("removeAttachment")}
            </button>
          </div>
          <Input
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
