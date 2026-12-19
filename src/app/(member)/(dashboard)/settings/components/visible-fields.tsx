"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { fields } from "@/lib/community";
import type { Preferences } from "@/lib/hooks/use-preferences";
import { useTranslation } from "@/lib/hooks/use-translation";
import { toggleItem } from "@/lib/utils/list";

export default function VisibleFields({
  preferences: { profile, update },
}: {
  preferences: Preferences;
}) {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col gap-4">
      <h2>{t("visibleFields")}</h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-2">
        {fields.map((field) => (
          <Label
            key={field}
            className="rounded-lg border bg-card px-3.5 py-3 has-data-[state=checked]:border-ring has-data-[state=checked]:bg-secondary has-data-[state=checked]:text-secondary-foreground"
          >
            <Checkbox
              checked={profile.visible.includes(field)}
              onCheckedChange={() =>
                update({ visible: toggleItem(profile.visible, field) })
              }
            />
            {t.label(field)}
          </Label>
        ))}
      </div>
    </section>
  );
}
