"use client";
import { useApp } from "@/lib/providers/member-provider";
export function LetterPrompts({
  onSelect,
}: {
  onSelect: (prompt: string) => void;
}) {
  const { t } = useApp();
  return (
    <div className="row">
      {[t("promptSelf"), t("promptOther"), t("promptBody")].map((s) => (
        <button
          type="button"
          className="chip"
          key={s}
          onClick={() => onSelect(s)}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
