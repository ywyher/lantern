"use client";
import { X } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Attachment } from "@/lib/hooks/use-attachment";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function AttachmentPreview({
  attachment,
  disabled,
}: {
  attachment: Attachment;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  if (!attachment.hasAttachment) return null;
  return (
    <>
      <div className="relative w-fit max-w-full">
        {attachment.preview && (
          <Image
            unoptimized
            className="max-h-44 w-auto max-w-64 rounded-lg object-contain"
            width={200}
            height={140}
            src={attachment.preview}
            alt={t("preview")}
            onError={() => {
              attachment.clear();
              toast.error(t("invalidImage"));
            }}
          />
        )}
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          className="absolute end-1.5 top-1.5 rounded-full"
          disabled={disabled}
          aria-label={t("removeAttachment")}
          title={t("removeAttachment")}
          onClick={attachment.clear}
        >
          <X />
        </Button>
      </div>
      <Input
        disabled={disabled}
        value={attachment.alt}
        onChange={(e) => attachment.setAlt(e.target.value)}
        placeholder={t("imageDescription")}
        aria-label={t("imageDescription")}
        maxLength={150}
      />
    </>
  );
}
