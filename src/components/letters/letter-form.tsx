"use client";
import { useState } from "react";
import Crisis from "@/components/crisis";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createLetter } from "@/lib/actions/letters";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";

export default function LetterForm() {
  const { t } = useTranslation();
  const [body, setBody] = useState("");
  const [shared, setShared] = useState(false);
  const [anon, setAnon] = useState(true);
  const letter = useAction(createLetter, { refresh: [entryQueries._def] });
  const openings = [t("promptSelf"), t("promptOther"), t("promptBody")];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!(await letter.run({ body, shared, anon }))) return;
    setBody("");
    setShared(false);
    setAnon(true);
  }
  return (
    <form
      aria-label={t("letterPrompt")}
      className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-5"
      onSubmit={handleSubmit}
    >
      <div className="flex flex-wrap gap-2">
        {openings.map((opening) => (
          <Button
            key={opening}
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => setBody(`${opening},\n${body}`)}
          >
            {opening}
          </Button>
        ))}
      </div>
      <Textarea
        dir="auto"
        className="min-h-64 font-display text-xl leading-relaxed md:text-xl"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        aria-label={t("letterPrompt")}
        placeholder={t("letterPrompt")}
        maxLength={8000}
      />
      <Crisis text={body} />
      <Label>
        <Checkbox
          checked={shared}
          onCheckedChange={(checked) => setShared(checked === true)}
        />
        {t("shareWithMembers")}
      </Label>
      <Label>
        <Checkbox
          checked={anon}
          onCheckedChange={(checked) => setAnon(checked === true)}
        />
        {t("anonymous")}
      </Label>
      <Button
        type="submit"
        className="self-end"
        disabled={letter.isPending || !body.trim()}
      >
        {shared ? t("share") : t("save")}
      </Button>
    </form>
  );
}
