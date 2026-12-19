"use client";
import { format } from "date-fns";
import { useState } from "react";
import Crisis from "@/components/crisis";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import DatePicker from "@/components/wins/date-picker";
import { createWin } from "@/lib/actions/wins";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";

export default function WinForm() {
  const { t } = useTranslation();
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const [day, setDay] = useState<Date>();
  const [shared, setShared] = useState(false);
  const win = useAction(createWin, { refresh: [entryQueries._def] });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const isSaved = await win.run({
      body,
      note,
      shared,
      date: day && format(day, "yyyy-MM-dd"),
    });
    if (!isSaved) return;
    setBody("");
    setNote("");
    setDay(undefined);
    setShared(false);
  }
  return (
    <form
      aria-label={t("winPrompt")}
      className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5"
      onSubmit={handleSubmit}
    >
      <Textarea
        dir="auto"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        aria-label={t("winPrompt")}
        placeholder={t("winPrompt")}
        maxLength={300}
      />
      <Crisis text={body} />
      <DatePicker day={day} onSelect={setDay} />
      <Input
        dir="auto"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={300}
        placeholder={t("optionalNote")}
        aria-label={t("note")}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Label>
          <Checkbox
            checked={shared}
            onCheckedChange={(checked) => setShared(checked === true)}
          />
          {t("shareWithMembers")}
        </Label>
        <Button type="submit" disabled={win.isPending || !body.trim()}>
          {shared ? t("share") : t("save")}
        </Button>
      </div>
    </form>
  );
}
