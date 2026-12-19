"use client";
import Link from "next/link";
import ConfirmButton from "@/components/confirm-button";
import { Button } from "@/components/ui/button";
import { deleteAccount } from "@/lib/actions/account";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function AccountSettings() {
  const { t } = useTranslation();
  const erase = useAction(deleteAccount);
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild variant="outline">
        <Link href="/api/account/export" prefetch={false} download>
          {t("exportData")}
        </Link>
      </Button>
      <ConfirmButton
        label={t("eraseAccount")}
        question={t("eraseConfirm")}
        size="default"
        className="text-destructive"
        onConfirm={async () => {
          if (await erase.run()) location.replace("/");
        }}
      />
    </div>
  );
}
