"use client";
import ConfirmButton from "@/components/confirm-button";
import { blockMember } from "@/lib/actions/members";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { accountQueries } from "@/lib/queries/account";
import { entryQueries } from "@/lib/queries/entries";
import { memberQueries } from "@/lib/queries/members";
import { messageQueries } from "@/lib/queries/messages";

export default function BlockUser({ id }: { id: string }) {
  const { t } = useTranslation();
  const block = useAction(blockMember, {
    // Blocking hides each person's content from the other everywhere.
    refresh: [
      accountQueries._def,
      entryQueries._def,
      memberQueries._def,
      messageQueries._def,
    ],
  });
  return (
    <ConfirmButton
      label={t("block")}
      question={t("blockConfirm")}
      className="text-destructive"
      onConfirm={() => block.run(id)}
    />
  );
}
