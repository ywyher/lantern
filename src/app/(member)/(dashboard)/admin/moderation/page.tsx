"use client";
import { ConfirmButton } from "@/components/confirm-button";
import { Media } from "@/components/entries/media";
import { useReports } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export default function Moderation() {
  const { t, act } = useApp();
  const reports = useReports();
  const pending = reports.filter((r) => !r.action);
  const reviewed = reports.filter((r) => r.action);
  const questions = {
    dismiss: t("dismissReport"),
    moderate: t("removeContent"),
    suspend: t("suspendAccount"),
  };
  return (
    <>
      <h2>
        {t("moderation")} · {pending.length}
      </h2>
      {!pending.length && <p>{t("noReports")}</p>}
      {[...pending, ...reviewed].map((r, index) => (
        <section className="stack" key={r.id}>
          {index === pending.length && (
            <h2>
              {t("reviewed")} · {reviewed.length}
            </h2>
          )}
          <div className="review-card">
            <small>{t("reportReason")}</small>
            <p dir="auto">{r.body}</p>
            <small>{t("reportedItem")}</small>
            <blockquote dir="auto">
              {r.content ?? t("unavailableItem")}
            </blockquote>
            {r.source && <Media source={r.source} />}
            <div className="row">
              {r.action ? (
                <small>
                  {t("reviewed")} · {t.label(r.action)}
                </small>
              ) : (
                (["dismiss", "moderate", "suspend"] as const).map((op) => (
                  <ConfirmButton
                    key={op}
                    label={t.label(op)}
                    className={op === "dismiss" ? "chip" : "chip danger"}
                    question={questions[op]}
                    onAccept={async () => act({ op, id: r.id })}
                  />
                ))
              )}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
