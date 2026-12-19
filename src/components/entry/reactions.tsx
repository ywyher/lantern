"use client";
import { Button } from "@/components/ui/button";
import { reactToEntry } from "@/lib/actions/entries";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";
import type { Entry } from "@/types/community";

export default function Reactions({ entry }: { entry: Entry }) {
  const { t } = useTranslation();
  const react = useAction(reactToEntry, { refresh: [entryQueries._def] });
  const options = [
    { emoji: "❤️", label: t("heartReaction"), count: entry.hearts },
    { emoji: "🤗", label: t("hugReaction"), count: entry.hugs },
  ] as const;
  return options.map(({ emoji, label, count }) => (
    <Button
      key={emoji}
      type="button"
      variant={entry.mine === emoji ? "secondary" : "outline"}
      size="sm"
      className="rounded-full"
      aria-label={`${label} · ${count}`}
      aria-pressed={entry.mine === emoji}
      disabled={react.isPending}
      onClick={() => react.run({ id: entry.id, body: emoji })}
    >
      {emoji} {count}
    </Button>
  ));
}
