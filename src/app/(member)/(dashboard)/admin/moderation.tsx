"use client";
import { Media } from "@/components/entries/media";
import { useReports } from "@/lib/hooks/use-community";
import { useApp } from "@/lib/providers/member-provider";
export function Moderation() {
  const { t, act } = useApp();
  const reports = useReports();
  return (
    <>
      <h1>{t("moderation")}</h1>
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
                  <button
                    type="button"
                    key={op}
                    onClick={() => {
                      if (confirm(`${t.label(op)}?`)) act({ op, id: r.id });
                    }}
                  >
                    {t.label(op)}
                  </button>
                ))}
          </div>
        </section>
      ))}
    </>
  );
}
