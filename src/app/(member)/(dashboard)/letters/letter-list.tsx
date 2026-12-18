"use client";
import { Composer } from "@/components/composer/composer";
import { Entries } from "@/components/entries/entries";
import { useEntries } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export function LetterList({ shared = false }: { shared?: boolean }) {
  const { t, me } = useApp();
  const items = useEntries(shared ? "sharedLetters" : "letters");
  return (
    <>
      <h1>{t("lettersTitle")}</h1>
      <div className="tabs row">
        <a aria-current={!shared} href="/letters">
          {t("myLetters")}
        </a>
        <a aria-current={shared} href="/letters/public">
          {t("sharedLetters")}
        </a>
      </div>
      {!shared && <Composer op="letter" />}
      <Entries
        list={items.filter(
          (i) => i.kind === "letter" && (shared ? i.shared : i.uid === me.id),
        )}
      />
    </>
  );
}
