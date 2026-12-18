"use client";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { ProfileFields } from "@/components/profile/profile-fields";
import { MyImages } from "@/components/profile/profile-images";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
      <Label>
        {t("bio")}
        <Textarea
          value={p.bio}
          maxLength={220}
          onChange={(e) => set({ ...p, bio: e.target.value })}
        />
      </Label>
      <ProfileFields {...{ p, set, other, setOther }} />
      <h2>{t("visibleFields")}</h2>
      <div className="visibility-grid">
        {fields.map((k) => (
          <Label key={k} className="row">
            <Checkbox
              checked={p.visible.includes(k)}
              onCheckedChange={() =>
                set({ ...p, visible: toggle(p.visible, k) })
              }
            />
            {t.label(k)}
          </Label>
        ))}
      </div>
      <section className="preferences stack">
        <Label className="row">
          <Switch
            checked={p.matching}
            onCheckedChange={() => set({ ...p, matching: !p.matching })}
          />
          {t("matching")}
        </Label>
        <small>{t("matchingHint")}</small>
        <Label className="row">
          <Switch
            checked={!!p.messageRequests}
            onCheckedChange={(e) => set({ ...p, messageRequests: e === true })}
          />
          {t("allowRequests")}
        </Label>
        <small>{t("requestsHint")}</small>
        <Label className="row">
          <Switch
            checked={p.notify}
            onCheckedChange={() => set({ ...p, notify: !p.notify })}
          />
          {t("notifications")}
        </Label>
      </section>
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
