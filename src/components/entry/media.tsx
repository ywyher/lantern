"use client";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";
import { mediaUrl } from "@/lib/utils/media";

/** GIFs load from Klipy only after the viewer asks for them. */
export default function Media({
  source,
  alt,
}: {
  source: string;
  alt?: string;
}) {
  const { t } = useTranslation();
  const isGif = source.startsWith("https://");
  const [isAllowed, setIsAllowed] = useState(!isGif);
  const [hasFailed, setHasFailed] = useState(false);

  if (hasFailed)
    return (
      <div className="flex items-center gap-3 text-muted-foreground">
        <span dir="auto">{alt || t("imageUnavailable")}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setHasFailed(false)}
        >
          {t("retry")}
        </Button>
      </div>
    );
  if (!isAllowed)
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit rounded-full"
        onClick={() => setIsAllowed(true)}
      >
        {t("loadGif")}
      </Button>
    );
  return (
    <Image
      unoptimized
      width={600}
      height={400}
      className="max-h-112 w-auto rounded-lg"
      src={isGif ? source : mediaUrl(source)}
      alt={alt || t("sharedImage")}
      onError={() => setHasFailed(true)}
    />
  );
}
