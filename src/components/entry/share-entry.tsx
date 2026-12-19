"use client";
import ConfirmButton from "@/components/confirm-button";
import { Button } from "@/components/ui/button";
import { shareEntry } from "@/lib/actions/entries";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { accountQueries } from "@/lib/queries/account";
import { entryQueries } from "@/lib/queries/entries";

/** Shares a win or letter with members, or makes it private again. */
export default function ShareEntry({
  id,
  shared,
}: {
  id: string;
  shared: boolean;
}) {
  const { t } = useTranslation();
  const share = useAction(shareEntry, {
    // Notifications about hidden content disappear with it.
    refresh: [entryQueries._def, accountQueries._def],
  });
  if (!shared)
    return (
      <ConfirmButton
        label={t("share")}
        question={t("shareConfirm")}
        onConfirm={() => share.run({ id, shared: true })}
      />
    );
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => share.run({ id, shared: false })}
    >
      {t("makePrivate")}
    </Button>
  );
}
