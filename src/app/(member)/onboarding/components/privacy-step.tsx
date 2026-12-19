"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Preferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";

export default function PrivacyStep({
  preferences: { profile, update },
}: {
  preferences: Preferences;
}) {
  const { t } = useTranslation();
  return (
    <>
      <h2>{t("visibilityQuestion")}</h2>
      <Label className="leading-normal">
        <Checkbox
          checked={profile.visible.includes("type")}
          onCheckedChange={(checked) =>
            update({
              visible: checked === true ? ["type", "course", "stage"] : [],
            })
          }
        />
        {t("allowVisibility")}
      </Label>
    </>
  );
}
