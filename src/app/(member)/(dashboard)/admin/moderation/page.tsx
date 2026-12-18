"use client";
import { ConfirmButton } from "@/components/confirm-button";
import { Media } from "@/components/entries/media";
import { useReports } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export default function Moderation() {
  const { t, act } = useApp();
  const reports = useReports();
  return (
    <>
      <h2>
        {t("moderation")} · {reports.length}
      </h2>
      {!reports.length && <p>{t("noReports")}</p>}
      {reports.map((r) => (
        <section className="entry" key={r.id}>
          <strong>{r.body}</strong>
          <p>{r.content}</p>
          {r.source && <Media source={r.source} />}
          <div className="row">
            {r.action
              ? t.label(r.action)
              : (["dismiss", "moderate", "suspend"] as const).map((op) => (
                  <ConfirmButton
                    key={op}
                    label={t.label(op)}
                    question={`${t.label(op)}?`}
                    onAccept={async () => act({ op, id: r.id })}
                  />
                ))}
          </div>
        </section>
      ))}
    </>
  );
}
