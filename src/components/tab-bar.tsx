"use client";
import { Button } from "@/components/ui/button";

type TabBarProps<Tab extends string> = {
  label: string;
  tabs: readonly { value: Tab; label: string }[];
  value: Tab;
  onChange: (value: Tab) => void;
};

export default function TabBar<Tab extends string>({
  label,
  tabs,
  value,
  onChange,
}: TabBarProps<Tab>) {
  return (
    <fieldset
      aria-label={label}
      className="flex w-fit max-w-full flex-wrap gap-1 rounded-3xl border bg-card p-1"
    >
      {tabs.map((tab) => (
        <Button
          key={tab.value}
          type="button"
          size="sm"
          className="rounded-full"
          variant={value === tab.value ? "secondary" : "ghost"}
          aria-pressed={value === tab.value}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
        </Button>
      ))}
    </fieldset>
  );
}
