"use client";
import { useApp } from "@/lib/providers/member-provider";
export function JournalFields({
  win,
  shared,
  share,
  anon,
  hide,
}: {
  win: boolean;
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
          <label>
            {t("optionalDate")}
            <input name="day" type="date" />
          </label>
          <input
            name="note"
            maxLength={300}
            placeholder={t("optionalNote")}
            aria-label={t("note")}
          />
        </>
      )}
      {
        <label className="row">
          <input
            type="checkbox"
            checked={shared}
            onChange={(e) => share(e.target.checked)}
          />
          {t("shareWithMembers")}
        </label>
      }
      {letter && (
        <label className="row">
          <input
            type="checkbox"
            checked={anon}
            onChange={(e) => hide(e.target.checked)}
          />
          {t("anonymous")}
        </label>
      )}
    </>
  );
}
