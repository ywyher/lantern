"use client";
import Pfp from "@/components/user/pfp";
import type { Preferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";

const avatars = [0, 1, 2, 3, 4, 5];

export default function AvatarPicker({
  preferences: { profile, update },
}: {
  preferences: Preferences;
}) {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t("fallbackAvatar")}</p>
      <div className="flex flex-wrap gap-3">
        {avatars.map((avatar) => (
          <button
            type="button"
            key={avatar}
            className="rounded-full outline-offset-4 outline-primary aria-pressed:outline-3"
            aria-label={`${t("avatar")} ${avatar + 1}`}
            aria-pressed={avatar === profile.avatar}
            onClick={() => update({ avatar })}
          >
            <Pfp avatar={avatar} />
          </button>
        ))}
      </div>
    </section>
  );
}
