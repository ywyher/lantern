"use client";
import { Composer } from "@/components/composer/composer";
import { Entries } from "@/components/entries/entries";
import { useEntries } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export default function WinsPage() {
  const { t, me } = useApp();
  const items = useEntries("wins");
  return (
    <>
      <h1>{t("smallWins")}</h1>
      <p>{t("winsIntro")}</p>
      <Composer op="win" />
      <Entries
        list={items.filter((i) => i.kind === "win" && i.uid === me.id)}
      />
    </>
  );
}
