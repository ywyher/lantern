"use client";
import LetterCard from "@/components/letters/letter-card";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function SharedLettersPage() {
  const { t } = useTranslation();
  const letters = useEntries("sharedLetters");
  if (!letters.length)
    return <p className="text-muted-foreground">{t("emptyEntries")}</p>;
  return letters.map((letter) => (
    <LetterCard key={letter.id} letter={letter} />
  ));
}
