"use client";
import { DatePicker } from "@/components/composer/date-picker";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/lib/providers/member-provider";
export function JournalFields({
  win,
  day,
  selectDay,
  shared,
  share,
  anon,
  hide,
}: {
  win: boolean;
  day?: Date;
  selectDay: (day?: Date) => void;
  shared: boolean;
  share: (v: boolean) => void;
  anon: boolean;
  hide: (v: boolean) => void;
}) {
  const { t } = useApp(),
    letter = !win;
  return (
    <>
      {win && (
        <>
          <DatePicker day={day} select={selectDay} />{" "}
          <Input
            name="note"
            maxLength={300}
            placeholder={t("optionalNote")}
            aria-label={t("note")}
          />
        </>
      )}
      {
        <Label className="row">
          <Checkbox
            checked={shared}
            onCheckedChange={(e) => share(e === true)}
          />
          {t("shareWithMembers")}
        </Label>
      }
      {letter && (
        <Label className="row">
          <Checkbox checked={anon} onCheckedChange={(e) => hide(e === true)} />
          {t("anonymous")}
        </Label>
      )}
    </>
  );
}
