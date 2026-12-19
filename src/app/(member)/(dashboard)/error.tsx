"use client";
import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function PageError({ reset }: { reset: () => void }) {
  const { t } = useTranslation();
  const boundary = useQueryErrorResetBoundary();
  return (
    <section className="flex flex-col items-start gap-5" role="alert">
      <h1>{t("loadError")}</h1>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          boundary.reset();
          reset();
        }}
      >
        {t("retry")}
      </Button>
    </section>
  );
}
