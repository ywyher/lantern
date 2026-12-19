"use client";
import LetterCard from "@/components/letters/letter-card";
import LetterForm from "@/components/letters/letter-form";
import { useEntries } from "@/lib/hooks/use-entries";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function LettersPage() {
  const { t } = useTranslation();
  const letters = useEntries("letters");
  return (
    <>
      <LetterForm />
      {letters.map((letter) => (
        <LetterCard key={letter.id} letter={letter} />
      ))}
      {!letters.length && (
        <p className="text-muted-foreground">{t("emptyEntries")}</p>
      )}
    </>
  );
}
