"use client";
import WinCard from "@/components/wins/win-card";
import { useTranslation } from "@/lib/hooks/use-translation";
import type { Entry } from "@/types/community";

export default function SharedWins({ wins }: { wins: Entry[] }) {
  const { t } = useTranslation();
  if (!wins.length) return null;
  return (
    <section className="flex flex-col gap-5 rounded-2xl border bg-secondary/50 p-4 sm:p-5">
      <h2>{t("smallWins")}</h2>
      {wins.map((win) => (
        <WinCard key={win.id} win={win} />
      ))}
    </section>
  );
}
