"use client";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useApp } from "@/lib/providers/member-provider";
export function AdminNav() {
  const { t } = useApp();
  const current = useSelectedLayoutSegment();
  return (
    <div className="between">
      <h1>{t("admin")}</h1>
      <nav aria-label={t("admin")} className="tabs row">
        {(["moderation", "users"] as const).map((tab) => (
          <Link key={tab} href={`/admin/${tab}`} aria-current={current === tab}>
            {t(tab)}
          </Link>
        ))}
      </nav>
    </div>
  );
}
