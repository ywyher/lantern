"use client";
import Link from "next/link";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function PeerNote() {
  const { t } = useTranslation();
  return (
    <p className="text-sm text-muted-foreground">
      {t("peerNote")}{" "}
      <Link
        href="/support"
        className="font-semibold underline underline-offset-4"
      >
        {t("getSupport")}
      </Link>
    </p>
  );
}
