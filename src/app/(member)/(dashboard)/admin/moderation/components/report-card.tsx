"use client";
import ConfirmButton from "@/components/confirm-button";
import Media from "@/components/entry/media";
import { reviewReport } from "@/lib/actions/reports";
import { useAction } from "@/lib/hooks/use-action";
import { useTranslation } from "@/lib/hooks/use-translation";
import { entryQueries } from "@/lib/queries/entries";
import { reportQueries } from "@/lib/queries/reports";
import type { Report } from "@/types/community";

export default function ReportCard({ report }: { report: Report }) {
  const { t } = useTranslation();
  const review = useAction(reviewReport, {
    refresh: [reportQueries._def, entryQueries._def],
  });
  const decisions = [
    { decision: "dismiss", question: t("dismissReport") },
    { decision: "moderate", question: t("removeContent") },
    { decision: "suspend", question: t("suspendAccount") },
  ] as const;
  return (
    <section className="flex flex-col gap-4 rounded-2xl border bg-card p-5">
      <div>
        <h3 className="text-sm text-muted-foreground">{t("reportReason")}</h3>
        <p dir="auto" className="whitespace-pre-wrap">
          {report.body}
        </p>
      </div>
      <div>
        <h3 className="text-sm text-muted-foreground">{t("reportedItem")}</h3>
        <blockquote
          dir="auto"
          className="border-s-3 border-ring ps-3 whitespace-pre-wrap"
        >
          {report.content ?? t("unavailableItem")}
        </blockquote>
      </div>
      {report.source && <Media source={report.source} />}
      {report.action ? (
        <p className="text-sm text-muted-foreground">
          {t("reviewed")} · {t.label(report.action)}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {decisions.map(({ decision, question }) => (
            <ConfirmButton
              key={decision}
              variant="outline"
              className={
                decision === "dismiss" ? undefined : "text-destructive"
              }
              label={t.label(decision)}
              question={question}
              onConfirm={() => review.run({ id: report.id, decision })}
            />
          ))}
        </div>
      )}
    </section>
  );
}
