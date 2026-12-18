"use client";
import { useApp } from "@/lib/providers/member-provider";
export function Block({ id }: { id: string }) {
  const { t, act } = useApp();
  return (
    <button
      type="button"
      className="danger"
      onClick={() => {
        if (confirm(t("blockConfirm"))) act({ op: "block", id });
      }}
    >
      {t("block")}
    </button>
  );
}
