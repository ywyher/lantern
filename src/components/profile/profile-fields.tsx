"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  courses,
  intents,
  type Profile,
  roles,
  spaces,
  stages,
  types,
} from "@/lib/community";
import { useApp } from "@/lib/providers/member-provider";

function toggle<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}
export function ProfileFields({
  p,
  set,
  other,
  setOther,
  current,
}: {
  p: Profile;
  set: (p: Profile) => void;
  other: string;
  setOther: (s: string) => void;
  current?: string;
}) {
  const { t } = useApp();
  const setup = !!current;
  const show = (key: string) =>
    current
      ? current === key || (key === "course" && current === "type")
      : !["type", "course", "stage"].includes(key) || p.role === roles[0];
  const options = (
    k: "role" | "stage" | "course" | "type" | "interests" | "intents",
    title: string,
    values: string[],
  ) =>
    show(k) && (
      <section className="stack">
        <h2>{title}</h2>
        <div className="row">
          {values.map((v) => {
            const multi = k === "interests" || k === "intents";
            return (
              <button
                type="button"
                key={v}
                className="chip"
                aria-pressed={multi ? p[k].includes(v) : p[k] === v}
                onClick={() => set({ ...p, [k]: multi ? toggle(p[k], v) : v })}
              >
                {t.label(v)}
              </button>
            );
          })}
        </div>
      </section>
    );
  return (
    <>
      {options("role", t("roleQuestion"), roles)}
      {options("type", t("typeQuestion"), types)}
      {options("course", t("courseQuestion"), courses)}
      {options("stage", t("stageQuestion"), stages)}
      {setup && show("privacy") && (
        <>
          <h2>{t("visibilityQuestion")}</h2>
          <Label className="row">
            <Checkbox
              checked={p.visible.includes("type")}
              onCheckedChange={(e) =>
                set({
                  ...p,
                  visible: e === true ? ["type", "course", "stage"] : [],
                })
              }
            />
            {t("allowVisibility")}
          </Label>
        </>
      )}
      {options("interests", t("interestsQuestion"), spaces.slice(0, 6))}
      {show("interests") && (
        <Label>
          {t("otherInterest")}
          <Input
            maxLength={40}
            value={other}
            onChange={(e) => setOther(e.target.value)}
          />
        </Label>
      )}
      {options("intents", t("goalsQuestion"), intents)}
    </>
  );
}
