"use client";
import Image from "next/image";
import { useState } from "react";
import { useApp } from "@/lib/providers/member-provider";
export function Media({ source, alt }: { source: string; alt?: string }) {
  const { t } = useApp(),
    [load, set] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <div className="row muted">
        <span dir="auto">{alt || t("imageUnavailable")}</span>
        <button type="button" onClick={() => setFailed(false)}>
          {t("retry")}
        </button>
      </div>
    );
  const gif = source.startsWith("https://");
  if (gif && !load)
    return (
      <button className="chip" type="button" onClick={() => set(true)}>
        {t("loadGif")}
      </button>
    );
  return (
    <Image
      onError={() => setFailed(true)}
      unoptimized
      width={600}
      height={400}
      className="media"
      src={gif ? source : `/api/s3/presigned-url?key=${source}`}
      alt={alt || t("sharedImage")}
    />
  );
}
