"use client";
import ReportCard from "@/app/(member)/(dashboard)/admin/moderation/components/report-card";
import { useReports } from "@/lib/hooks/use-reports";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function ModerationPage() {
  const { t } = useTranslation();
  const reports = useReports();
  const pending = reports.filter((report) => !report.action);
  const reviewed = reports.filter((report) => report.action);
  return (
    <>
      <h2>
        {t("moderation")} · {pending.length}
      </h2>
      {!pending.length && <p>{t("noReports")}</p>}
      {pending.map((report) => (
        <ReportCard key={report.id} report={report} />
      ))}
      {reviewed.length > 0 && (
        <h2>
          {t("reviewed")} · {reviewed.length}
        </h2>
      )}
      {reviewed.map((report) => (
        <ReportCard key={report.id} report={report} />
      ))}
    </>
  );
}
