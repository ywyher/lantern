"use client";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function OptionGroup({
  title,
  options,
  selected,
  onSelect,
}: {
  title: string;
  options: string[];
  selected: string[];
  onSelect: (option: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col gap-4">
      <h2>{title}</h2>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <Button
              key={option}
              type="button"
              className="h-auto rounded-full whitespace-normal"
              variant={isSelected ? "secondary" : "outline"}
              aria-pressed={isSelected}
              onClick={() => onSelect(option)}
            >
              {t.label(option)}
            </Button>
          );
        })}
      </div>
    </section>
  );
}
