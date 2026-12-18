"use client";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { ProfileFields } from "@/components/profile/profile-fields";
import { MyImages } from "@/components/profile/profile-images";
import { fields } from "@/lib/community";
import { usePreferences } from "@/lib/hooks/use-preferences";
import { useApp } from "@/lib/providers/member-provider";
import { AccountSettings } from "./account-settings";
export default function SettingsPage() {
  const { me, t } = useApp();
  const { p, set, other, setOther, save } = usePreferences();
  function toggle<T>(list: T[], item: T) {
    return list.includes(item)
      ? list.filter((x) => x !== item)
      : [...list, item];
  }
  return (
    <>
      <h1>{t("settings")}</h1>
      <h2>{me.name}</h2>
      <MyImages />
      <small>{t("fallbackAvatar")}</small>
      <div className="row">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            className="swatch"
            aria-label={t("avatar") + (n + 1)}
            aria-pressed={n === p.avatar}
            onClick={() => set({ ...p, avatar: n })}
          >
            <Avatar n={n} />
          </button>
        ))}
      </div>
      <label>
        {t("bio")}
        <textarea
          value={p.bio}
          maxLength={220}
          onChange={(e) => set({ ...p, bio: e.target.value })}
        />
      </label>
      <ProfileFields {...{ p, set, other, setOther }} />
      <h2>{t("visibleFields")}</h2>
      {fields.map((k) => (
        <label key={k} className="row">
          <input
            type="checkbox"
            checked={p.visible.includes(k)}
            onChange={() => set({ ...p, visible: toggle(p.visible, k) })}
          />
          {t.label(k)}
        </label>
      ))}
      <hr />
      <label className="row">
        <input
          type="checkbox"
          checked={p.matching}
          onChange={() => set({ ...p, matching: !p.matching })}
        />
        {t("matching")}
      </label>
      <small>{t("matchingHint")}</small>
      <label className="row">
        <input
          type="checkbox"
          checked={p.notify}
          onChange={() => set({ ...p, notify: !p.notify })}
        />
        {t("notifications")}
      </label>
      <button
        className="primary"
        type="button"
        onClick={async () => {
          if (await save()) toast.success(t("saved"));
        }}
      >
        {t("save")}
      </button>
      <AccountSettings />
    </>
  );
}
