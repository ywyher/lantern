"use client";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import type { Gif } from "@/lib/commands";
import { useApp } from "@/lib/providers/member-provider";
export function Attachments({
  busy,
  file,
  gif,
  choose,
  select,
}: {
  busy: boolean;
  file?: File;
  gif?: Gif;
  choose: (file?: File) => void;
  select: (gif?: Gif) => void;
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
  if (!file && !gif) return null;
  return (
    <>
      <div className="attachment-wrap">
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
          disabled={busy}
          className="attachment-remove"
          aria-label={t("removeAttachment")}
          title={t("removeAttachment")}
          type="button"
          onClick={() => {
            choose(undefined);
            select(undefined);
          }}
        >
          <X size={18} />
        </button>
      </div>
      <Input
        disabled={busy}
        name="alt"
        placeholder={t("imageDescription")}
        aria-label={t("imageDescription")}
        maxLength={150}
      />
    </>
  );
}
