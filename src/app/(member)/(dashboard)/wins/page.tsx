"use client";
import WinCard from "@/components/wins/win-card";
import WinForm from "@/components/wins/win-form";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function WinsPage() {
  const { t } = useTranslation();
  const wins = useEntries("wins");
  return (
    <>
      <h1>{t("smallWins")}</h1>
      <p>{t("winsIntro")}</p>
      <WinForm />
      {wins.map((win) => (
        <WinCard key={win.id} win={win} />
      ))}
      {!wins.length && (
        <p className="text-muted-foreground">{t("emptyEntries")}</p>
      )}
    </>
  );
}
