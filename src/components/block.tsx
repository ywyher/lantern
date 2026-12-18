"use client";
import { ConfirmButton } from "@/components/confirm-button";
import { useApp } from "@/lib/providers/member-provider";
export function Block({ id }: { id: string }) {
  const { t, act } = useApp();
  return (
    <ConfirmButton
      label={t("block")}
      question={t("blockConfirm")}
      className="danger"
      onAccept={async () => act({ op: "block", id })}
    />
  );
}
