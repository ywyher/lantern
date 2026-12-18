"use client";
import Link from "next/link";
import { useApp } from "@/lib/providers/member-provider";
export function Crisis({ text }: { text: string }) {
  const { t } = useApp();
  return /suicid|kill myself|hurt myself|self[- ]?harm|end my life|want to die|انتحار|أنتحر|أؤذي نفسي|أريد الموت/i.test(
    text,
  ) ? (
    <aside className="support">
      {t("crisisMessage")}{" "}
      <Link href="/support" target="_blank" rel="noreferrer">
        {t("findSupport")}
      </Link>
    </aside>
  ) : null;
}
