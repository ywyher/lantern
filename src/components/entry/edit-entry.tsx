"use client";
import { useState } from "react";
import Crisis from "@/components/crisis";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { editEntry } from "@/lib/actions/entries";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";

type EditEntryProps = {
  id: string;
  body: string;
  maxLength?: number;
  onClose: () => void;
};

export default function EditEntry({
  id,
  body,
  maxLength = 8000,
  onClose,
}: EditEntryProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(body);
  const edit = useAction(editEntry, { refresh: [entryQueries._def] });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (await edit.run({ id, body: draft })) onClose();
  }
  return (
    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
      <Textarea
        aria-label={t("edit")}
        dir="auto"
        maxLength={maxLength}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      <Crisis text={draft} />
      <div className="flex gap-2">
        <Button
          type="submit"
          size="sm"
          disabled={edit.isPending || !draft.trim() || draft === body}
        >
          {t("save")}
        </Button>
        <Button type="button" size="sm" variant="ghost" onClick={onClose}>
          {t("cancel")}
        </Button>
      </div>
    </form>
  );
}
