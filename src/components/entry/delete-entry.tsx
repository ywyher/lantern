"use client";
import ConfirmButton from "@/components/confirm-button";
import { deleteEntry } from "@/lib/actions/entries";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { accountQueries } from "@/lib/queries/account";
import { entryQueries } from "@/lib/queries/entries";

export default function DeleteEntry({ id }: { id: string }) {
  const { t } = useTranslation();
  const remove = useAction(deleteEntry, {
    // Notifications about hidden content disappear with it.
    refresh: [entryQueries._def, accountQueries._def],
  });
  return (
    <ConfirmButton
      label={t("delete")}
      question={t("deleteConfirm")}
      onConfirm={() => remove.run(id)}
    />
  );
}
