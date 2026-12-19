"use client";
import Link from "next/link";
import { useTranslation } from "@/lib/hooks/use-translation";

const crisisPattern =
  /suicid|kill myself|hurt myself|self[- ]?harm|end my life|want to die|انتحار|أنتحر|أؤذي نفسي|أريد الموت/i;

/** Offers support when someone's writing suggests they may be in danger. */
export default function Crisis({ text }: { text: string }) {
  const { t } = useTranslation();
  if (!crisisPattern.test(text)) return null;
  return (
    <aside className="rounded-2xl border bg-secondary p-5 text-secondary-foreground">
      {t("crisisMessage")}{" "}
      <Link
        href="/support"
        target="_blank"
        rel="noreferrer"
        className="font-semibold text-primary underline underline-offset-4"
      >
        {t("findSupport")}
      </Link>
    </aside>
  );
}
