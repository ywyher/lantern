"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Comments from "@/components/comments/comments";
import { Button } from "@/components/ui/button";
import WinCard from "@/components/wins/win-card";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function WinDiscussion({ id }: { id: string }) {
  const { t } = useTranslation();
  const [win] = useEntries("sharedWin", id, 1);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>{t("smallWins")}</h1>
        <Button asChild variant="ghost">
          <Link href="/feed">
            <ArrowLeft className="rtl:rotate-180" />
            {t("feed")}
          </Link>
        </Button>
      </div>
      {win ? (
        <>
          <WinCard win={win} showCommentsLink={false} />
          <Comments entryId={id} />
        </>
      ) : (
        <p>{t("unavailableItem")}</p>
      )}
    </>
  );
}
