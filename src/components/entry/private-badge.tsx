"use client";
import { LockKeyhole } from "lucide-react";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function PrivateBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <LockKeyhole size={14} />
      {t("private")}
    </span>
  );
}
