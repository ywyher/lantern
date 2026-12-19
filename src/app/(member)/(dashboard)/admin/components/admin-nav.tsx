"use client";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function AdminNav() {
  const { t } = useTranslation();
  const current = useSelectedLayoutSegment();
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1>{t("admin")}</h1>
      <nav aria-label={t("admin")} className="flex gap-2">
        {(["moderation", "users"] as const).map((tab) => (
          <Button
            key={tab}
            asChild
            size="sm"
            className="rounded-full"
            variant={current === tab ? "secondary" : "ghost"}
          >
            <Link
              href={`/admin/${tab}`}
              aria-current={current === tab ? "page" : undefined}
            >
              {t(tab)}
            </Link>
          </Button>
        ))}
      </nav>
    </div>
  );
}
