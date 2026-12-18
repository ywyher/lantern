"use client";
import Link from "next/link";
import { useState } from "react";
import { Follow } from "@/components/follow";
import { ProfileFields } from "@/components/profile/profile-fields";
import { Progress } from "@/components/ui/progress";
import { roles, slug, spaces, stages } from "@/lib/community";
import { usePreferences } from "@/lib/hooks/use-preferences";
import { useApp } from "@/lib/providers/member-provider";
export default function OnboardingPage() {
  const { t } = useApp();
  const { p, set, other, setOther, tags, save } = usePreferences();
  const [index, step] = useState(0);
  const steps = [
    "role",
    ...(p.role === roles[0] ? ["type", "stage", "privacy"] : []),
    "interests",
    "intents",
    "finish",
  ];
  const current = steps[index];
  const suggestions = [
    ...new Set([
      ...(p.role === roles[0] && p.stage === stages[0]
        ? [spaces[6]]
        : roles.slice(1, 3).includes(p.role)
          ? [spaces[7]]
          : []),
      ...tags.filter((i) => spaces.includes(i)),
      ...spaces,
    ]),
  ].slice(0, 3);
  async function next() {
    if (current !== "intents" || (await save(true))) step(index + 1);
  }
  return (
    <main className="narrow">
      {" "}
      <small>
        {index + 1} / {steps.length}
      </small>
      <Progress
        value={Math.round(((index + 1) * 100) / steps.length)}
        aria-label={`${index + 1} / ${steps.length}`}
      />
      <ProfileFields {...{ p, set, other, setOther, current }} />
      {current === "finish" ? (
        <>
          <h2>{t("welcome")}</h2>
          <p>{t("followedInterests")}</p>
          {suggestions.map((s) => (
            <div className="between" key={s}>
              {t.label(s)}
              <Follow space={slug(s)} />
            </div>
          ))}
          <Link className="primary" href="/feed">
            {t("finish")}
          </Link>
        </>
      ) : (
        <div className="between">
          <button
            type="button"
            disabled={!index}
            onClick={() => step(index - 1)}
          >
            {t("back")}
          </button>
          <button type="button" className="primary" onClick={next}>
            {current === "role" && !p.role ? t("skip") : t("next")}
          </button>
        </div>
      )}
    </main>
  );
}
