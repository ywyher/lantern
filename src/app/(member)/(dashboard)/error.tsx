"use client";
import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { useApp } from "@/lib/providers/member-provider";
export default function PageError({ reset }: { reset: () => void }) {
  const { t } = useApp();
  const boundary = useQueryErrorResetBoundary();
  return (
    <section className="stack" role="alert">
      <h1>{t("loadError")}</h1>
      <button
        className="chip"
        type="button"
        onClick={() => {
          boundary.reset();
          reset();
        }}
      >
        {t("retry")}
      </button>
    </section>
  );
}
