import ky from "ky";
import { useState } from "react";
import { toast } from "sonner";
import {
  defaults,
  fields,
  intents,
  type Profile,
  roles,
  slug,
  spaces,
  stages,
  types,
} from "@/lib/community";
import { Avatar, useApp } from "./context";
export function Follow({ space }: { space: string }) {
  const { spaces, t, act } = useApp(),
    on = spaces.includes(space);
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={on}
      onClick={() => act({ op: "follow", id: space, flag: !on })}
    >
      {on ? t("Following") : t("Follow")}
    </button>
  );
}
function toggle<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}
export function Preferences({ setup = false }: { setup?: boolean }) {
  const { profile, t, act, me } = useApp();
  const [p, set] = useState<Profile>(profile || defaults);
  const [index, step] = useState(0);
  const [other, setOther] = useState(
    p.interests.find((i) => !spaces.includes(i)) || "",
  );
  const steps = [
    "role",
    ...(p.role === roles[0] ? ["type", "stage", "privacy"] : []),
    "interests",
    "intents",
    "finish",
  ];
  const current = steps[index];
  const show = (k: string) =>
    setup ? current === k : steps.includes(k) && k !== "finish";
  const tags = [
    ...p.interests.filter((i) => spaces.slice(0, 6).includes(i)),
    ...(other.trim() ? [other.trim()] : []),
  ];
  const options = (
    k: "role" | "stage" | "type" | "interests" | "intents",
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
                {t(v)}
              </button>
            );
          })}
        </div>
      </section>
    );
  const save = async () => {
    if (
      await act({
        op: "profile",
        profile: { ...p, interests: tags },
        flag: setup,
      })
    ) {
      if (setup) step(index + 1);
      else toast.success(t("Saved", "تم الحفظ"));
    }
  };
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
  return (
    <div className="stack">
      {setup ? (
        <>
          <small>
            {index + 1} / {steps.length}
          </small>
          <progress value={index + 1} max={steps.length} />
        </>
      ) : (
        <>
          <h1>{t("Settings")}</h1>
          <h2>{me.name}</h2>
          <div className="row">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                className="swatch"
                aria-label={t("Avatar ", "الصورة ") + (n + 1)}
                aria-pressed={n === p.avatar}
                onClick={() => set({ ...p, avatar: n })}
              >
                <Avatar n={n} />
              </button>
            ))}
          </div>
          <label>
            {t("Short public bio", "نبذة للأعضاء")}
            <textarea
              value={p.bio}
              maxLength={220}
              onChange={(e) => set({ ...p, bio: e.target.value })}
            />
          </label>
        </>
      )}
      {options(
        "role",
        t("Who are you here as?", "ما الذي أتى بك إلى هنا؟"),
        roles,
      )}
      {options(
        "type",
        t("Which type of hepatitis?", "ما نوع التهاب الكبد؟"),
        types,
      )}
      {options(
        "stage",
        t("Where are you in your journey?", "في أي مرحلة أنت الآن؟"),
        stages,
      )}
      {setup && show("privacy") && (
        <>
          <h2>
            {t(
              "Share your type and stage?",
              "هل ترغب في مشاركة النوع والمرحلة؟",
            )}
          </h2>
          <label className="row">
            <input
              type="checkbox"
              checked={p.visible.includes("type")}
              onChange={(e) =>
                set({
                  ...p,
                  visible: e.target.checked ? ["type", "stage"] : [],
                })
              }
            />
            {t("Let other members see this", "السماح للأعضاء برؤية ذلك")}
          </label>
        </>
      )}
      {options(
        "interests",
        t("What do you love?", "ما الذي تحبه؟"),
        spaces.slice(0, 6),
      )}
      {show("interests") && (
        <label>
          {t("Another interest", "اهتمام آخر")}
          <input
            maxLength={40}
            value={other}
            onChange={(e) => setOther(e.target.value)}
          />
        </label>
      )}
      {options(
        "intents",
        t("What are you hoping for?", "ما الذي تأمله؟"),
        intents,
      )}
      {setup ? (
        current === "finish" ? (
          <>
            <h2>{t("Make yourself at home", "أهلًا بك في بيتك")}</h2>
            <p>
              {t(
                "We followed your interests. You can change these anytime.",
                "تابعنا اهتماماتك. يمكنك تغييرها في أي وقت.",
              )}
            </p>
            {suggestions.map((s) => (
              <div className="between" key={s}>
                {t(s)}
                <Follow space={slug(s)} />
              </div>
            ))}
            <a className="primary" href="/feed">
              {t("Finish")}
            </a>
          </>
        ) : (
          <div className="between">
            <button
              type="button"
              disabled={!index}
              onClick={() => step(index - 1)}
            >
              {t("Back")}
            </button>
            <button
              type="button"
              className="primary"
              onClick={() => (current === "intents" ? save() : step(index + 1))}
            >
              {current === "role" && !p.role ? t("Skip") : t("Next")}
            </button>
          </div>
        )
      ) : (
        <>
          <h2>{t("Visible to other members", "ما يراه الأعضاء")}</h2>
          {fields.map((k) => (
            <label key={k} className="row">
              <input
                type="checkbox"
                checked={p.visible.includes(k)}
                onChange={() => set({ ...p, visible: toggle(p.visible, k) })}
              />
              {t(k)}
            </label>
          ))}
          <hr />
          <label className="row">
            <input
              type="checkbox"
              checked={p.matching}
              onChange={() => set({ ...p, matching: !p.matching })}
            />
            {t("Open to being matched", "متاح للتعارف")}
          </label>
          <small>
            {t(
              "Make at least one interest, type or stage visible to find a match.",
              "أظهر اهتمامًا أو نوعًا أو مرحلة للعثور على شخص مشابه.",
            )}
          </small>
          <label className="row">
            <input
              type="checkbox"
              checked={p.notify}
              onChange={() => set({ ...p, notify: !p.notify })}
            />
            {t("Notifications")}
          </label>
          <button className="primary" type="button" onClick={save}>
            {t("Save")}
          </button>
          <hr />
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              try {
                await ky.post("/api/auth/change-password", {
                  json: {
                    ...Object.fromEntries(new FormData(form)),
                    revokeOtherSessions: true,
                  },
                });
                form.reset();
                toast.success(t("Saved", "تم الحفظ"));
              } catch {
                toast.error(t("Check your password", "تحقق من كلمة المرور"));
              }
            }}
          >
            <label>
              {t("Current password", "كلمة المرور الحالية")}
              <input required name="currentPassword" type="password" />
            </label>
            <label>
              {t("New password", "كلمة المرور الجديدة")}
              <input
                name="newPassword"
                type="password"
                required
                minLength={8}
              />
            </label>
            <button type="submit" className="chip">
              {t("Change password", "تغيير كلمة المرور")}
            </button>
          </form>
          <a href="/api/community?export=1" download>
            {t("Export my data", "تنزيل بياناتي")}
          </a>
          <button
            className="danger"
            type="button"
            onClick={async () => {
              if (
                confirm(
                  t(
                    "Permanently delete your account and content?",
                    "هل تريد حذف حسابك ومحتواك نهائيًا؟",
                  ),
                ) &&
                (await act({ op: "erase" }))
              )
                location.replace("/");
            }}
          >
            {t("Delete my account", "حذف حسابي")}
          </button>
        </>
      )}
    </div>
  );
}
