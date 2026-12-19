"use client";
import { ImagePlus } from "lucide-react";
import GifPicker from "@/components/gif-picker";
import { Button } from "@/components/ui/button";
import { IMAGE_ACCEPT } from "@/lib/constants/image";
import { useAccount } from "@/lib/hooks/use-account";
import type { Attachment } from "@/lib/hooks/use-attachment";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function AttachmentPicker({
  attachment,
  disabled,
}: {
  attachment: Attachment;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  const { klipy } = useAccount();
  if (attachment.hasAttachment) return null;
  return (
    <>
      <Button
        asChild
        variant="outline"
        size="icon"
        className="relative rounded-full focus-within:ring-[3px] focus-within:ring-ring/50"
      >
        <label>
          <ImagePlus />
          <input
            type="file"
            disabled={disabled}
            className="absolute inset-0 cursor-pointer opacity-0 file:cursor-pointer"
            aria-label={t("image")}
            accept={IMAGE_ACCEPT}
            onChange={(e) => {
              attachment.selectFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </Button>
      {klipy && (
        <GifPicker disabled={disabled} onGifClick={attachment.selectGif} />
      )}
    </>
  );
}
